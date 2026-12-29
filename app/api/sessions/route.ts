import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { getInitialGreeting, getSubtopicBySlug } from '@/lib/ai-engine';
import { getLocalizedTopicTitle } from '@/lib/i18n';

const createSessionSchema = z.object({
  topicId: z.string().uuid().optional(),
  subtopicSlug: z.string().min(2).default('recursividad-pila'),
  avatarCharacter: z.enum(['alex', 'sani', 'duck']),
  avatarColor: z.string().min(4).max(20).default('#F5D0A9'),
  locale: z.enum(['en', 'es', 'zh', 'hi', 'fr']).default('en'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createSessionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid session payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { topicId, subtopicSlug, avatarCharacter, avatarColor, locale } =
      parsed.data;

    // Resolver un topic_id válido en Supabase para mantener integridad referencial
    let resolvedDbTopicId = topicId;
    if (!resolvedDbTopicId) {
      const { data: fallbackTopic } = await supabase
        .from('topics')
        .select('id')
        .limit(1)
        .single();
      resolvedDbTopicId = fallbackTopic?.id;
    }

    if (!resolvedDbTopicId) {
      return NextResponse.json(
        { error: 'No base topic found in database' },
        { status: 404 }
      );
    }

    const subtopic = getSubtopicBySlug(subtopicSlug);

    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .insert({
        topic_id: resolvedDbTopicId,
        avatar_character: avatarCharacter,
        avatar_color: avatarColor,
        emotion: 'aburrido',
        intelligence_score: 0,
        confusion_score: 0,
        sparks: 30,
        streak: 0,
        status: 'active',
      })
      .select('*')
      .single();

    if (sessionError || !session) {
      return NextResponse.json(
        { error: 'Could not create session', details: sessionError?.message },
        { status: 500 }
      );
    }

    const localizedTitle = getLocalizedTopicTitle(
      subtopic.slug,
      subtopic.localized.en.title,
      locale
    );
    const greeting = getInitialGreeting(avatarCharacter, localizedTitle, locale);

    const { data: welcomeMessage } = await supabase
      .from('messages')
      .insert({
        session_id: session.id,
        role: 'assistant',
        content: greeting,
        emotion_after: 'aburrido',
      })
      .select('*')
      .single();

    return NextResponse.json({
      session,
      topic: {
        id: resolvedDbTopicId,
        slug: subtopic.slug,
        title: localizedTitle,
        category: subtopic.themeId,
        difficulty: subtopic.difficulty,
        description: subtopic.localized[locale].description,
        conceptCount: subtopic.concepts.length,
      },
      messages: welcomeMessage ? [welcomeMessage] : [],
      beliefs: [],
    });
  } catch (error) {
    console.error('POST /api/sessions error:', error);
    return NextResponse.json(
      { error: 'Internal error creating session' },
      { status: 500 }
    );
  }
}