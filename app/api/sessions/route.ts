import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { getInitialGreeting } from '@/lib/ai-engine';

const createSessionSchema = z.object({
  topicId: z.string().uuid(),
  avatarCharacter: z.enum(['alex', 'sani', 'duck']),
  avatarColor: z.string().min(4).max(20).default('#F5D0A9'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createSessionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos inválidos para iniciar sesión', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { topicId, avatarCharacter, avatarColor } = parsed.data;

    const { data: topic, error: topicError } = await supabase
      .from('topics')
      .select('*')
      .eq('id', topicId)
      .single();

    if (topicError || !topic) {
      return NextResponse.json(
        { error: 'Tema no encontrado' },
        { status: 404 }
      );
    }

    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .insert({
        topic_id: topic.id,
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
        { error: 'No se pudo crear la sesión', details: sessionError?.message },
        { status: 500 }
      );
    }

    const greeting = getInitialGreeting(avatarCharacter, topic.title);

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
        id: topic.id,
        slug: topic.slug,
        title: topic.title,
        category: topic.category,
        difficulty: topic.difficulty,
        description: topic.description,
        conceptCount: Array.isArray(topic.concepts) ? topic.concepts.length : 4,
      },
      messages: welcomeMessage ? [welcomeMessage] : [],
      beliefs: [],
    });
  } catch (error) {
    console.error('POST /api/sessions error:', error);
    return NextResponse.json(
      { error: 'Error interno al crear sesión' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Falta parámetro id' }, { status: 400 });
  }

  const { data: session, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !session) {
    return NextResponse.json({ error: 'Sesión no encontrada' }, { status: 404 });
  }

  const [{ data: topic }, { data: messages }, { data: beliefs }, { data: exams }] =
    await Promise.all([
      supabase.from('topics').select('id, slug, title, category, difficulty, description, concepts').eq('id', session.topic_id).single(),
      supabase.from('messages').select('*').eq('session_id', id).order('created_at', { ascending: true }),
      supabase.from('avatar_beliefs').select('*').eq('session_id', id).order('updated_at', { ascending: true }),
      supabase.from('exam_attempts').select('*').eq('session_id', id).order('created_at', { ascending: false }),
    ]);

  return NextResponse.json({
    session,
    topic: topic
      ? {
          id: topic.id,
          slug: topic.slug,
          title: topic.title,
          category: topic.category,
          difficulty: topic.difficulty,
          description: topic.description,
          conceptCount: Array.isArray(topic.concepts) ? topic.concepts.length : 4,
        }
      : null,
    messages: messages || [],
    beliefs: beliefs || [],
    exams: exams || [],
  });
}