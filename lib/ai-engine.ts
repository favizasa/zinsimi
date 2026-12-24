import { generateText } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import type {
  AvatarBelief,
  AvatarCharacter,
  AvatarEmotion,
  Topic,
} from './types';

const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

export const evaluatorSchema = z.object({
  beliefs: z
    .array(
      z.object({
        concept_key: z.string(),
        belief_text: z.string(),
        is_correct: z.coerce.boolean().catch(true),
        misconception_note: z
          .string()
          .nullish()
          .transform((v) => v ?? null),
      })
    )
    .catch([]),
  intelligence_delta: z.coerce
    .number()
    .transform((n) => Math.max(-25, Math.min(45, Math.round(n))))
    .catch(0),
  confusion_delta: z.coerce
    .number()
    .transform((n) => Math.max(-30, Math.min(40, Math.round(n))))
    .catch(0),
  sparks_earned: z.coerce
    .number()
    .transform((n) => Math.max(0, Math.min(35, Math.round(n))))
    .catch(0),
  is_overwhelming: z.coerce.boolean().catch(false),
  explanation_quality: z
    .enum(['excellent', 'good', 'partial', 'wrong', 'off_topic'])
    .catch('partial'),
  evaluator_note: z.string().catch(''),
});

export type EvaluatorResult = z.infer<typeof evaluatorSchema>;

const examResultSchema = z.object({
  answers: z
    .array(
      z.object({
        question_id: z.string(),
        question: z.string(),
        avatar_answer: z.string(),
        is_correct: z.coerce.boolean().catch(false),
        feedback: z.string(),
      })
    )
    .catch([]),
  summary: z.string().catch('Evaluación completada.'),
});

export type ExamPipelineResult = z.infer<typeof examResultSchema>;

function extractJsonObject(text: string): unknown {
  const cleaned = text
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('El modelo no devolvió un objeto JSON válido');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function computeNextEmotion(params: {
  intelligence: number;
  confusion: number;
  streak: number;
  isOverwhelming: boolean;
  quality: EvaluatorResult['explanation_quality'];
}): AvatarEmotion {
  const { intelligence, confusion, streak, isOverwhelming, quality } = params;

  if (isOverwhelming) return 'abrumado';
  if (quality === 'wrong' || confusion >= 45) return 'confundido';
  if (intelligence >= 90 && confusion <= 15) return 'inteligente_pro';
  if (intelligence >= 70 && confusion <= 25) return 'erudito';
  if (streak >= 2 && (quality === 'excellent' || quality === 'good')) {
    return 'kawaii';
  }
  if (quality === 'excellent' || quality === 'good') return 'aprendiendo';
  if (quality === 'partial') return 'pensativo';
  if (intelligence === 0) return 'aburrido';
  return 'pensativo';
}

const CHARACTER_PROFILES: Record<
  AvatarCharacter,
  { name: string; style: string }
> = {
  alex: {
    name: 'Alex',
    style:
      'Chico curioso estilo anime de secundaria/universidad, usa expresiones juveniles naturales ("¡Oh, ya capto!", "Espera, espera...").',
  },
  sani: {
    name: 'Sani',
    style:
      'Chica entusiasta estilo anime, expresiva y organizada con su libreta ("¡Ooh, lo anoto!", "¿Y si pasa esto otro?").',
  },
  duck: {
    name: 'Pato',
    style:
      'Un pato adorable sin género estilo mascota anime, simpático y curioso; de vez en cuando suelta un suave "cuac" cuando se emociona o se confunde.',
  },
};

export function getInitialGreeting(
  character: AvatarCharacter,
  topicTitle: string
): string {
  if (character === 'duck') {
    return `*bosteza y agita una alita* Cuac... ¿"${topicTitle}"? Suena larguísimo y no entiendo nada todavía. ¡Explícamelo con tus palabras desde cero, porfa!`;
  }
  if (character === 'sani') {
    return `*apoya la cabeza en su libreta vacía* Uff, hoy toca "${topicTitle}" y tengo la mente en blanco... ¿Me lo explicas con tus propias palabras? Prometo tomar apuntes.`;
  }
  return `*mira al techo aburrido* Oye, sinceramente no entiendo nada de "${topicTitle}". ¿Me enseñas tú cómo funciona desde cero?`;
}

/**
 * AGENTE 1: EVALUADOR OCULTO (Ground-Truth Judge)
 */
export async function runHiddenEvaluator(params: {
  topic: Topic;
  userMessage: string;
  currentBeliefs: AvatarBelief[];
  recentHistory: { role: string; content: string }[];
}): Promise<EvaluatorResult> {
  const { topic, userMessage, currentBeliefs, recentHistory } = params;

  const prompt = `Eres el AGENTE EVALUADOR OCULTO de ZinSimi (juego basado en el Efecto Protégé).
Compara la explicación del estudiante contra la VERDAD VERIFICADA del tema y devuelve ÚNICAMENTE un objeto JSON válido (sin markdown ni texto extra).

TEMA: ${topic.title}
CONCEPTOS VERIFICADOS (usa estos concept_key exactos):
${JSON.stringify(topic.concepts, null, 2)}

ERRORES COMUNES CONOCIDOS:
${JSON.stringify(topic.common_misconceptions || [], null, 2)}

MEMORIA ACTUAL DEL AVATAR:
${JSON.stringify(
  currentBeliefs.map((b) => ({
    concept_key: b.concept_key,
    belief_text: b.belief_text,
    is_correct: b.is_correct,
  })),
  null,
  2
)}

HISTORIAL RECIENTE:
${recentHistory.slice(-6).map((m) => `${m.role}: ${m.content}`).join('\n')}

NUEVA EXPLICACIÓN DEL ESTUDIANTE:
"""
${userMessage}
"""

REGLAS:
1. Si explica bien 1 o más conceptos (aunque use palabras simples), agrégalos a "beliefs" con su "concept_key" exacto, is_correct: true, misconception_note: null. Usa intelligence_delta entre 15 y 40 (según cuántos conceptos cubrió), confusion_delta entre -5 y -20, sparks_earned entre 10 y 25, explanation_quality: "good" o "excellent".
2. Si enseña algo FALSO o contradictorio, guárdalo en "beliefs" con is_correct: false, resume la idea falsa en "belief_text" y explica el error real en "misconception_note". Usa intelligence_delta entre -5 y -15, confusion_delta entre 20 y 35, sparks_earned: 0, explanation_quality: "wrong".
3. Si CORRIGE un error previo del avatar, sobreescribe ese "concept_key" con is_correct: true, misconception_note: null, intelligence_delta: 20, confusion_delta: -25, sparks_earned: 20, explanation_quality: "excellent".
4. Marca is_overwhelming: true solo si el mensaje supera 550 caracteres de puro texto denso sin estructura.
5. Si solo saluda o está fuera de tema: beliefs: [], intelligence_delta: 0, confusion_delta: 0, sparks_earned: 0, explanation_quality: "off_topic".

Responde SOLO este JSON:
{
  "beliefs": [
    {
      "concept_key": "clave_exacta",
      "belief_text": "Resumen breve de lo que entendió el avatar",
      "is_correct": true,
      "misconception_note": null
    }
  ],
  "intelligence_delta": 20,
  "confusion_delta": -5,
  "sparks_earned": 15,
  "is_overwhelming": false,
  "explanation_quality": "good",
  "evaluator_note": "Diagnóstico interno breve"
}`;

  let rawText = '';
  try {
    const result = await generateText({
      model: google(MODEL_NAME),
      temperature: 0.1,
      prompt,
    });
    rawText = result.text;

    const parsed = extractJsonObject(rawText);
    return evaluatorSchema.parse(parsed);
  } catch (error) {
    console.error('Error en Agente Evaluador:', error, '\nRaw:', rawText);
    return {
      beliefs: [],
      intelligence_delta: 0,
      confusion_delta: 5,
      sparks_earned: 0,
      is_overwhelming: false,
      explanation_quality: 'partial',
      evaluator_note: 'No se pudo clasificar con precisión este turno.',
    };
  }
}

/**
 * AGENTE 2: APRENDIZ ANIME (Solo lee avatar_beliefs)
 */
export async function runApprenticeAgent(params: {
  character: AvatarCharacter;
  topicTitle: string;
  emotion: AvatarEmotion;
  intelligence: number;
  confusion: number;
  beliefs: AvatarBelief[];
  recentHistory: { role: string; content: string }[];
  userMessage: string;
  isOverwhelming: boolean;
}): Promise<string> {
  const {
    character,
    topicTitle,
    emotion,
    intelligence,
    confusion,
    beliefs,
    recentHistory,
    userMessage,
    isOverwhelming,
  } = params;

  const profile = CHARACTER_PROFILES[character];

  const systemPrompt = `Eres ${profile.name}, un aprendiz en el juego educativo ZinSimi.
Personalidad: ${profile.style}
Tema que estás intentando aprender: "${topicTitle}".

ESTADO ACTUAL:
- Emoción anime actual: ${emotion}
- Nivel de inteligencia en este tema: ${intelligence}/100
- Nivel de confusión: ${confusion}/100

TU MEMORIA ACTUAL (esto es LO ÚNICO que sabes sobre "${topicTitle}"):
${
  beliefs.length === 0
    ? '(Tu memoria está COMPLETAMENTE VACÍA. Todavía no sabes nada del tema.)'
    : beliefs
        .map((b) => `- [${b.concept_key}]: "${b.belief_text}"`)
        .join('\n')
}

REGLAS INQUEBRANTABLES:
1. PROHIBIDO usar conocimientos propios de programación que NO estén en TU MEMORIA ACTUAL. Nunca corrijas al usuario ni le expliques la respuesta real.
2. Si el usuario te enseñó algo equivocado (y está en tu memoria), ¡crételo literalmente y aplícalo de forma graciosa o confundida para que el usuario note su propio error!
3. Adapta tu tono a tu emoción anime actual (${emotion}):
   - aburrido: desganado, pide que empiecen fácil.
   - miedoso: nervioso por el examen o tema difícil.
   - abrumado: mareado por tanto texto de golpe, pide ir paso a paso.
   - confundido: te haces bolas en modo "burro" gracioso.
   - pensativo: haces una pregunta corta para confirmar si entendiste.
   - aprendiendo: entusiasmado, tomas nota y preguntas qué sigue.
   - kawaii: súper feliz por lo bien que te explican, agradeces con ternura.
   - erudito: hablas ordenado y haces una pregunta más profunda o de caso borde.
   - inteligente_pro: modo pro confiado (como acomodándote los lentes anime), listo para que te manden al examen.
4. Responde en español, máximo 3 a 4 líneas cortas estilo diálogo de juego (puedes usar una acción breve entre asteriscos).
${isOverwhelming ? 'NOTA: El usuario envió demasiado texto de golpe; reacciona abrumado pidiéndole ir más despacio.' : ''}`;

  const conversationText = recentHistory
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Estudiante' : profile.name}: ${m.content}`)
    .join('\n');

  const { text } = await generateText({
    model: google(MODEL_NAME),
    temperature: 0.75,
    system: systemPrompt,
    prompt: `${conversationText}\nEstudiante: ${userMessage}\n${profile.name}:`,
  });

  return text.trim();
}

/**
 * MODO EXAMEN (El Timbre):
 * El avatar responde las 3 preguntas usando EXCLUSIVAMENTE su memoria aislada,
 * y luego el Evaluador califica esas respuestas contra la verdad real.
 */
export async function runExamPipeline(params: {
  character: AvatarCharacter;
  topic: Topic;
  beliefs: AvatarBelief[];
}): Promise<ExamPipelineResult> {
  const { character, topic, beliefs } = params;
  const profile = CHARACTER_PROFILES[character];
  const questions = topic.exam_questions || [];

  const prompt = `Simula y califica el examen final de ZinSimi en DOS fases estrictas y devuelve ÚNICAMENTE un JSON válido.

PERSONAJE QUE RINDE EL EXAMEN: ${profile.name} (${profile.style})
TEMA: ${topic.title}

FASE A — MEMORIA EXCLUSIVA DEL PERSONAJE (LO ÚNICO QUE PUEDE USAR PARA RESPONDER):
${
  beliefs.length === 0
    ? '(MEMORIA VACÍA: no sabe nada, debe admitir nervioso que no le enseñaron esto todavía.)'
    : beliefs
        .map((b) => `- [${b.concept_key}]: "${b.belief_text}"`)
        .join('\n')
}

FASE B — VERDAD VERIFICADA DEL TEMA (SOLO PARA QUE EL PROFESOR CALIFIQUE):
${JSON.stringify(topic.concepts, null, 2)}

PREGUNTAS DEL EXAMEN:
${JSON.stringify(questions, null, 2)}

REGLAS CRÍTICAS:
1. Para cada pregunta, escribe "avatar_answer" en primera persona como ${profile.name}, usando EXCLUSIVAMENTE la memoria de la FASE A.
   - Si un concepto NO está en la memoria del personaje, debe responder con honestidad que su tutor aún no se lo explicó (y marcar is_correct: false).
   - Si le enseñaron un error, ${profile.name} debe repetir ese error con total convicción en su examen (y marcar is_correct: false).
2. En "feedback", explica brevemente al estudiante humano por qué su aprendiz acertó o falló esa pregunta (qué le faltó enseñar o qué error le transmitió).
3. En "summary", escribe un resumen motivador y concreto (2 frases) de lo que el estudiante dominó al enseñar y qué debería reforzar.

Devuelve SOLO este JSON:
{
  "answers": [
    {
      "question_id": "q1",
      "question": "Texto de la pregunta",
      "avatar_answer": "Respuesta en personaje usando solo su memoria",
      "is_correct": true,
      "feedback": "Explicación para el estudiante humano"
    }
  ],
  "summary": "Resumen final del examen"
}`;

  let rawText = '';
  try {
    const result = await generateText({
      model: google(MODEL_NAME),
      temperature: 0.25,
      prompt,
    });
    rawText = result.text;
    const parsed = extractJsonObject(rawText);
    return examResultSchema.parse(parsed);
  } catch (error) {
    console.error('Error en Modo Examen:', error, '\nRaw:', rawText);
    return {
      answers: questions.map((q) => ({
        question_id: q.id,
        question: q.question,
        avatar_answer: 'Mmm... me puse nervioso en el examen y se me mezclaron las ideas.',
        is_correct: false,
        feedback: 'No pudimos calificar esta respuesta automáticamente; intenta de nuevo.',
      })),
      summary: 'Hubo un problema al procesar el examen. Vuelve a intentarlo.',
    };
  }
}