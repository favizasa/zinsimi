import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import {
  clampScore,
  computeNextEmotion,
  runApprenticeAgent,
  runHiddenEvaluator,
} from '@/lib/ai-engine';
import type { AvatarBelief, Topic } from '@/lib/types';

const teachBodySchema = z.object({
  message: z.string().trim().min(1, 'Escribe una explicación primero').max(2000),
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
        { error: 'Mensaje inválido', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const userMessage = parsed.data.message;

    // 1. Cargar sesión, tema real, memoria actual y últimos mensajes
    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Sesión no encontrada' }, { status: 404 });
    }

    const [{ data: topic }, { data: currentBeliefs }, { data: recentMessages }] =
      await Promise.all([
        supabase.from('topics').select('*').eq('id', session.topic_id).single(),
        supabase.from('avatar_beliefs').select('*').eq('session_id', sessionId),
        supabase
          .from('messages')
          .select('role, content')
          .eq('session_id', sessionId)
          .order('created_at', { ascending: true })
          .limit(12),
      ]);

    if (!topic) {
      return NextResponse.json({ error: 'Tema no encontrado' }, { status: 404 });
    }

    // 2. Guardar mensaje del estudiante
    await supabase.from('messages').insert({
      session_id: sessionId,
      role: 'user',
      content: userMessage,
    });

    // 3. Ejecutar Agente Evaluador Oculto (Cerebro 1)
    const evaluation = await runHiddenEvaluator({
      topic: topic as Topic,
      userMessage,
      currentBeliefs: (currentBeliefs || []) as AvatarBelief[],
      recentHistory: recentMessages || [],
    });

    // 4. Actualizar memoria aislada del avatar (solo conceptos válidos del tema)
    const validKeys = new Set(
      ((topic as Topic).concepts || []).map((c) => c.key)
    );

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
            : belief.misconception_note || 'Concepto explicado de forma imprecisa.',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'session_id,concept_key' }
      );
    }

    // Recargar memoria actualizada para el Agente Aprendiz
    const { data: updatedBeliefs } = await supabase
      .from('avatar_beliefs')
      .select('*')
      .eq('session_id', sessionId);

    const beliefsList = (updatedBeliefs || []) as AvatarBelief[];

    // 5. Recalcular puntaje, racha, chispas y emoción anime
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

    // 6. Ejecutar Agente Aprendiz Anime (Cerebro 2 - SOLO ve beliefsList)
    const apprenticeReply = await runApprenticeAgent({
      character: session.avatar_character,
      topicTitle: topic.title,
      emotion: nextEmotion,
      intelligence: newIntelligence,
      confusion: newConfusion,
      beliefs: beliefsList,
      recentHistory: recentMessages || [],
      userMessage,
      isOverwhelming: evaluation.is_overwhelming,
    });

    // 7. Guardar estado actualizado y respuesta del avatar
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
        error: 'Error al procesar la enseñanza',
        details: error instanceof Error ? error.message : 'Error desconocido',
      },
      { status: 500 }
    );
  }
}