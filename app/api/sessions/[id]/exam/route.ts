import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { runExamPipeline } from '@/lib/ai-engine';
import type { AvatarBelief, AvatarEmotion, Topic } from '@/lib/types';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await context.params;

    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Sesión no encontrada' }, { status: 404 });
    }

    const [{ data: topic }, { data: beliefs }] = await Promise.all([
      supabase.from('topics').select('*').eq('id', session.topic_id).single(),
      supabase.from('avatar_beliefs').select('*').eq('session_id', sessionId),
    ]);

    if (!topic) {
      return NextResponse.json({ error: 'Tema no encontrado' }, { status: 404 });
    }

    const examResult = await runExamPipeline({
      character: session.avatar_character,
      topic: topic as Topic,
      beliefs: (beliefs || []) as AvatarBelief[],
    });

    const total = examResult.answers.length || 3;
    const score = examResult.answers.filter((a) => a.is_correct).length;
    const passed = score >= Math.ceil(total * 0.66); // Aprueba con 2/3 o 3/3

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
      { error: 'Error al ejecutar el examen' },
      { status: 500 }
    );
  }
}