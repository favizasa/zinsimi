import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  const { data, error } = await supabase
    .from('topics')
    .select('id, slug, title, category, difficulty, description, concepts')
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: 'No se pudieron cargar los temas', details: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ topics: data });
}