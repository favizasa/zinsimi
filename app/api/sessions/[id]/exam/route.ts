import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { getSubtopicBySlug, runExamPipeline } from '@/lib/ai-engine';
import type { AvatarBelief, AvatarEmotion, Locale } from '@/lib/types';

const examBodySchema = z
  .object({
    subtopicSlug: z.string().default('recursividad-pila'),
    locale: z.enum(['en', 'es', 'zh', 'hi', 'fr']).default('en'),
  })
  .default({ subtopicSlug: 'recursividad-pila', locale: 'en' });

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await context.params;
    let locale: Locale = 'en';
    let subtopicSlug = 'recursividad-pila';

    try {
      const raw = await request.json();
      const parsed = examBodySchema.safeParse(raw);
      if (parsed.success) {
        locale = parsed.data.locale;
        subtopicSlug = parsed.data.subtopicSlug;
      }
    } catch {
      locale = 'en';
    }

    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const { data: beliefs } = await supabase
      .from('avatar_beliefs')
      .select('*')
      .eq('session_id', sessionId);

    const subtopic = getSubtopicBySlug(subtopicSlug);

    const examResult = await runExamPipeline({
      character: session.avatar_character,
      subtopic,
      beliefs: (beliefs || []) as AvatarBelief[],
      locale,
    });

    const total = examResult.answers.length || 3;
    const score = examResult.answers.filter((a) => a.is_correct).length;
    const passed = score >= Math.ceil(total * 0.66);

    const finalEmotion: AvatarEmotion = passed
      ? 'inteligente_pro'
      : score === 0
      ? 'miedoso'
      : 'confundido';

    const newIntelligence = passed
      ? Math.max(session.intelligence_score, score === total ? 100 : 90)
      : session.intelligence_score;

    const [{ data: updatedSession }, { data: attempt }] = await Promise.all([
      supabase
        .from('sessions')
        .update({
          emotion: finalEmotion,
          intelligence_score: newIntelligence,
          status: passed ? 'completed' : 'active',
          sparks: session.sparks + (passed ? 25 : 5),
          updated_at: new Date().toISOString(),
        })
        .eq('id', sessionId)
        .select('*')
        .single(),
      supabase
        .from('exam_attempts')
        .insert({
          session_id: sessionId,
          score,
          total_questions: total,
          passed,
          answers: examResult.answers,
          summary: examResult.summary,
        })
        .select('*')
        .single(),
      supabase.from('tool_usages').insert({
        session_id: sessionId,
        tool_name: 'timbre',
        cost: 0,
        result: { score, total, passed },
      }),
    ]);

    return NextResponse.json({
      session: updatedSession,
      exam: attempt,
    });
  } catch (error) {
    console.error('POST /api/sessions/[id]/exam error:', error);
    return NextResponse.json(
      { error: 'Error running exam' },
      { status: 500 }
    );
  }
}