import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import type { AvatarBelief, Topic } from '@/lib/types';

const toolBodySchema = z.object({
  tool: z.enum(['pala', 'bombilla', 'lupa']),
});

const TOOL_COSTS = {
  lupa: 10,
  bombilla: 15,
  pala: 20,
} as const;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await context.params;
    const body = await request.json();
    const parsed = toolBodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Herramienta inválida' }, { status: 400 });
    }

    const { tool } = parsed.data;
    const cost = TOOL_COSTS[tool];

    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Sesión no encontrada' }, { status: 404 });
    }

    if (session.sparks < cost) {
      return NextResponse.json(
        {
          error: `Necesitas ${cost} chispas para usar esta herramienta (tienes ${session.sparks}). ¡Explica un concepto bien para ganar más!`,
        },
        { status: 400 }
      );
    }

    const [{ data: topic }, { data: beliefs }] = await Promise.all([
      supabase.from('topics').select('*').eq('id', session.topic_id).single(),
      supabase.from('avatar_beliefs').select('*').eq('session_id', sessionId),
    ]);

    if (!topic) {
      return NextResponse.json({ error: 'Tema no encontrado' }, { status: 404 });
    }

    const beliefsList = (beliefs || []) as AvatarBelief[];
    const typedTopic = topic as Topic;

    let actualCost: number = cost;
    let payload: Record<string, unknown> = {};

    if (tool === 'lupa') {
      payload = {
        title: 'Cuaderno del Aprendiz (Lupa)',
        description:
          beliefsList.length === 0
            ? 'El cuaderno todavía está en blanco. ¡Empieza explicándole el concepto básico!'
            : 'Esto es exactamente lo que tu aprendiz tiene anotado en su mente ahora mismo:',
        notes: beliefsList.map((b) => ({
          concept_key: b.concept_key,
          belief_text: b.belief_text,
        })),
      };
    } else if (tool === 'bombilla') {
      const correctKeys = new Set(
        beliefsList.filter((b) => b.is_correct).map((b) => b.concept_key)
      );
      const wrongBelief = beliefsList.find((b) => !b.is_correct);
      const missingConcept = typedTopic.concepts.find(
        (c) => !correctKeys.has(c.key)
      );

      if (wrongBelief) {
        payload = {
          title: 'Chispa de Idea (Bombilla)',
          hint: `Parece que tu aprendiz guardó una idea torcida sobre "${wrongBelief.concept_key}". Prueba aclarar ese punto con un ejemplo concreto o usa La Pala para excavar el error exacto.`,
        };
      } else if (missingConcept) {
        payload = {
          title: 'Chispa de Idea (Bombilla)',
          hint: `Tu aprendiz todavía no tiene claro el concepto de "${missingConcept.label}". Intenta explicárselo con tus propias palabras y un ejemplo corto.`,
        };
      } else {
        actualCost = 0;
        payload = {
          title: '¡Todo cubierto!',
          hint: 'Tu aprendiz ya cubrió todos los conceptos clave de este tema. ¡Ya puedes tocar El Timbre y mandarlo al examen! (No se cobraron chispas).',
        };
      }
    } else if (tool === 'pala') {
      const errors = beliefsList.filter((b) => !b.is_correct);
      if (errors.length === 0) {
        actualCost = 0;
        payload = {
          title: 'Excavación Limpia (La Pala)',
          foundErrors: false,
          message:
            '¡Buenas noticias! Excavaste en la mente de tu aprendiz y no hay errores conceptuales enterrados. No se cobraron chispas.',
          errors: [],
        };
      } else {
        payload = {
          title: '¡Errores Desenterrados! (La Pala)',
          foundErrors: true,
          message:
            'Encontraste exactamente qué entendió mal tu aprendiz. Explícale de nuevo estos puntos para corregirlo:',
          errors: errors.map((e) => ({
            concept_key: e.concept_key,
            belief_text: e.belief_text,
            misconception_note:
              e.misconception_note || 'Concepto incompleto o impreciso.',
          })),
        };
      }
    }

    const newSparks = Math.max(0, session.sparks - actualCost);

    const [{ data: updatedSession }] = await Promise.all([
      supabase
        .from('sessions')
        .update({ sparks: newSparks, updated_at: new Date().toISOString() })
        .eq('id', sessionId)
        .select('*')
        .single(),
      supabase.from('tool_usages').insert({
        session_id: sessionId,
        tool_name: tool,
        cost: actualCost,
        result: payload,
      }),
    ]);

    return NextResponse.json({
      tool,
      costCharged: actualCost,
      session: updatedSession,
      result: payload,
    });
  } catch (error) {
    console.error('POST /api/sessions/[id]/tools error:', error);
    return NextResponse.json(
      { error: 'No se pudo usar la herramienta' },
      { status: 500 }
    );
  }
}