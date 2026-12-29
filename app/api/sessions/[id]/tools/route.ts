import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { generateTeachingOptions } from '@/lib/ai-engine';
import { TRANSLATIONS } from '@/lib/i18n';
import type { AvatarBelief, Locale, Topic } from '@/lib/types';

const toolBodySchema = z.object({
  tool: z.enum(['pala', 'bombilla', 'lupa', 'opciones']),
  locale: z.enum(['en', 'es', 'zh', 'hi', 'fr']).default('en'),
});

const TOOL_COSTS = {
  lupa: 10,
  bombilla: 15,
  opciones: 15,
  pala: 20,
} as const;

const OPTIONS_TITLE: Record<Locale, { title: string; desc: string }> = {
  en: {
    title: '3 Teaching Alternatives (15 ⚡)',
    desc: 'Pick one of these explanations to teach your apprentice right away:',
  },
  es: {
    title: '3 Alternativas para Enseñar (15 ⚡)',
    desc: 'Elige una de estas explicaciones para enseñarle a tu aprendiz ahora mismo:',
  },
  zh: {
    title: '3 种教学选项 (15 ⚡)',
    desc: '选择以下任意一种解释立即发送给你的学徒：',
  },
  hi: {
    title: 'पढ़ाने के 3 विकल्प (15 ⚡)',
    desc: 'अपने शिष्य को तुरंत समझाने के लिए इनमें से एक विकल्प चुनें:',
  },
  fr: {
    title: "3 Alternatives d'Explication (15 ⚡)",
    desc: 'Choisissez une de ces explications pour enseigner immédiatement :',
  },
};

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await context.params;
    const body = await request.json();
    const parsed = toolBodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid tool' }, { status: 400 });
    }

    const { tool, locale } = parsed.data;
    const t = TRANSLATIONS[locale].toolsApi;
    const cost = TOOL_COSTS[tool];

    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (session.sparks < cost) {
      return NextResponse.json(
        { error: t.notEnoughSparks(cost, session.sparks) },
        { status: 400 }
      );
    }

    const [{ data: topic }, { data: beliefs }] = await Promise.all([
      supabase.from('topics').select('*').eq('id', session.topic_id).single(),
      supabase.from('avatar_beliefs').select('*').eq('session_id', sessionId),
    ]);

    if (!topic) {
      return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    const beliefsList = (beliefs || []) as AvatarBelief[];
    const typedTopic = topic as Topic;
    const localizedConcepts =
      TRANSLATIONS[locale].topicsBySlug[typedTopic.slug]?.concepts || {};

    let actualCost: number = cost;
    let payload: Record<string, unknown> = {};

    if (tool === 'lupa') {
      payload = {
        title: t.lupaTitle,
        description: beliefsList.length === 0 ? t.lupaEmpty : t.lupaFilled,
        notes: beliefsList.map((b) => ({
          concept_key: localizedConcepts[b.concept_key] || b.concept_key,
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
        const conceptLabel =
          localizedConcepts[wrongBelief.concept_key] || wrongBelief.concept_key;
        payload = {
          title: t.bombillaTitle,
          hint: t.bombillaWrong(conceptLabel),
        };
      } else if (missingConcept) {
        const conceptLabel =
          localizedConcepts[missingConcept.key] || missingConcept.label;
        payload = {
          title: t.bombillaTitle,
          hint: t.bombillaMissing(conceptLabel),
        };
      } else {
        actualCost = 0;
        payload = {
          title: t.bombillaDoneTitle,
          hint: t.bombillaDoneHint,
        };
      }
    } else if (tool === 'opciones') {
      const options = await generateTeachingOptions({
        topic: typedTopic,
        beliefs: beliefsList,
        locale,
      });
      payload = {
        title: OPTIONS_TITLE[locale].title,
        description: OPTIONS_TITLE[locale].desc,
        options,
      };
    } else if (tool === 'pala') {
      const errors = beliefsList.filter((b) => !b.is_correct);
      if (errors.length === 0) {
        actualCost = 0;
        payload = {
          title: t.palaCleanTitle,
          foundErrors: false,
          message: t.palaCleanMsg,
          errors: [],
        };
      } else {
        payload = {
          title: t.palaFoundTitle,
          foundErrors: true,
          message: t.palaFoundMsg,
          errors: errors.map((e) => ({
            concept_key: localizedConcepts[e.concept_key] || e.concept_key,
            belief_text: e.belief_text,
            misconception_note: e.misconception_note || '',
          })),
        };
      }
    }

    const newSparks = Math.max(0, session.sparks - actualCost);

    const { data: updatedSession } = await supabase
      .from('sessions')
      .update({ sparks: newSparks, updated_at: new Date().toISOString() })
      .eq('id', sessionId)
      .select('*')
      .single();

    await supabase.from('tool_usages').insert({
      session_id: sessionId,
      tool_name: tool === 'opciones' ? 'bombilla' : tool,
      cost: actualCost,
      result: { requested_tool: tool, ...payload },
    });

    return NextResponse.json({
      tool,
      costCharged: actualCost,
      session: updatedSession,
      result: payload,
    });
  } catch (error) {
    console.error('POST /api/sessions/[id]/tools error:', error);
    return NextResponse.json(
      { error: 'Could not activate tool' },
      { status: 500 }
    );
  }
}