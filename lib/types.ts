export type Locale = 'en' | 'es' | 'zh' | 'hi' | 'fr';

export type AvatarCharacter = 'alex' | 'sani' | 'duck';

export type AvatarEmotion =
  | 'aburrido'
  | 'miedoso'
  | 'abrumado'
  | 'confundido'
  | 'pensativo'
  | 'aprendiendo'
  | 'kawaii'
  | 'erudito'
  | 'inteligente_pro';

export interface TopicConcept {
  key: string;
  label: string;
  truth: string;
}

export interface ExamQuestion {
  id: string;
  question: string;
}

export interface Topic {
  id: string;
  slug: string;
  title: string;
  category: string;
  difficulty: 'basico' | 'intermedio' | 'avanzado';
  description: string;
  concepts: TopicConcept[];
  common_misconceptions?: string[];
  exam_questions?: ExamQuestion[];
}

export interface AvatarBelief {
  id: string;
  session_id: string;
  concept_key: string;
  belief_text: string;
  is_correct: boolean;
  misconception_note: string | null;
}

export interface GameSession {
  id: string;
  topic_id: string;
  avatar_character: AvatarCharacter;
  avatar_color: string;
  emotion: AvatarEmotion;
  intelligence_score: number;
  confusion_score: number;
  sparks: number;
  streak: number;
  status: 'active' | 'exam' | 'completed';
}