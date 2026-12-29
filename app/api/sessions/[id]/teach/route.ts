import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import {
  clampScore,
  computeNextEmotion,
  getSubtopicBySlug,
  runApprenticeAgent,
  runHiddenEvaluator,
} from '@/lib/ai-engine';
import { getLocalizedTopicTitle } from '@/lib/i18n';
import type { AvatarBelief } from '@/lib/types';

const teachBodySchema = z
  .object({
    message: z.string().trim().max(2000).default(''),
    imageDataUrl: z.string().max(1_500_000).optional(),
    subtopicSlug: z.string().default('recursividad-pila'),
    locale: z.enum(['en', 'es', 'zh', 'hi', 'fr']).default('en'),
  })
  .refine((d) => d.message.length > 0 || Boolean(d.imageDataUrl), {
    message: 'Provide a text explanation or an example image',
  });

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await context.params;
    const body = await request.json();
    const parsed = teachBodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid message', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { message: userMessage, imageDataUrl, subtopicSlug, locale } =
      parsed.data;

    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const [{ data: currentBeliefs }, { data: recentMessages }] =
      await Promise.all([
        supabase.from('avatar_beliefs').select('*').eq('session_id', sessionId),
        supabase
          .from('messages')
          .select('role, content')
          .eq('session_id', sessionId)
          .order('created_at', { ascending: true })
          .limit(12),
      ]);

    const subtopic = getSubtopicBySlug(subtopicSlug);

    await supabase.from('messages').insert({
      session_id: sessionId,
      role: 'user',
      content:
        userMessage ||
        (imageDataUrl ? '[Example image shared]' : 'Explanation'),
    });

    const evaluation = await runHiddenEvaluator({
      subtopic,
      userMessage,
      imageDataUrl,
      currentBeliefs: (currentBeliefs || []) as AvatarBelief[],
      recentHistory: recentMessages || [],
      locale,
    });

    const validKeys = new Set(subtopic.concepts.map((c) => c.key));

    for (const belief of evaluation.beliefs) {
      const normalizedKey = validKeys.has(belief.concept_key)
        ? belief.concept_key
        : `extra_${belief.concept_key.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;

      await supabase.from('avatar_beliefs').upsert(
        {
          session_id: sessionId,
          concept_key: normalizedKey,
          belief_text: belief.belief_text,
          is_correct: belief.is_correct,
          misconception_note: belief.is_correct
            ? null
            : belief.misconception_note || 'Concept explained imprecisely.',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'session_id,concept_key' }
      );
    }

    const { data: updatedBeliefs } = await supabase
      .from('avatar_beliefs')
      .select('*')
      .eq('session_id', sessionId);

    const beliefsList = (updatedBeliefs || []) as AvatarBelief[];

    const newIntelligence = clampScore(
      session.intelligence_score + evaluation.intelligence_delta
    );
    const newConfusion = clampScore(
      session.confusion_score + evaluation.confusion_delta
    );
    const newStreak =
      evaluation.explanation_quality === 'excellent' ||
      evaluation.explanation_quality === 'good'
        ? session.streak + 1
        : 0;
    const newSparks = Math.max(0, session.sparks + evaluation.sparks_earned);

    const nextEmotion = computeNextEmotion({
      intelligence: newIntelligence,
      confusion: newConfusion,
      streak: newStreak,
      isOverwhelming: evaluation.is_overwhelming,
      quality: evaluation.explanation_quality,
    });

    const localizedTitle = getLocalizedTopicTitle(
      subtopic.slug,
      subtopic.localized.en.title,
      locale
    );

    const apprenticeReply = await runApprenticeAgent({
      character: session.avatar_character,
      topicTitle: localizedTitle,
      emotion: nextEmotion,
      intelligence: newIntelligence,
      confusion: newConfusion,
      beliefs: beliefsList,
      recentHistory: recentMessages || [],
      userMessage,
      imageDataUrl,
      isOverwhelming: evaluation.is_overwhelming,
      locale,
    });

    const [{ data: updatedSession }, { data: assistantMessage }] =
      await Promise.all([
        supabase
          .from('sessions')
          .update({
            emotion: nextEmotion,
            intelligence_score: newIntelligence,
            confusion_score: newConfusion,
            sparks: newSparks,
            streak: newStreak,
            updated_at: new Date().toISOString(),
          })
          .eq('id', sessionId)
          .select('*')
          .single(),
        supabase
          .from('messages')
          .insert({
            session_id: sessionId,
            role: 'assistant',
            content: apprenticeReply,
            emotion_after: nextEmotion,
            evaluator_feedback: evaluation,
          })
          .select('*')
          .single(),
      ]);

    return NextResponse.json({
      session: updatedSession,
      reply: assistantMessage,
      delta: {
        intelligence: evaluation.intelligence_delta,
        confusion: evaluation.confusion_delta,
        sparks: evaluation.sparks_earned,
        quality: evaluation.explanation_quality,
      },
      beliefCount: beliefsList.length,
    });
  } catch (error) {
    console.error('POST /api/sessions/[id]/teach error:', error);
    return NextResponse.json(
      {
        error: 'Error processing explanation',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}