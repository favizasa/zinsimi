import { generateText } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { getSubtopicBySlug, type CurriculumSubtopic } from './curriculum';
import {
  getLocalizedGreeting,
  getLocalizedTopicTitle,
  LANGUAGE_NAMES,
} from './i18n';
import type {
  AvatarBelief,
  AvatarCharacter,
  AvatarEmotion,
  Locale,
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
  summary: z.string().catch('Evaluation completed.'),
});

export type ExamPipelineResult = z.infer<typeof examResultSchema>;

const optionsSchema = z.object({
  options: z
    .array(
      z.object({
        id: z.string(),
        tag: z.string(),
        text: z.string(),
      })
    )
    .min(1)
    .max(3),
});

export interface TeachingOption {
  id: string;
  tag: string;
  text: string;
}

function extractJsonObject(text: string): unknown {
  const cleaned = text
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('Model did not return a valid JSON object');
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
      'Curious, sharp anime-style student ("Oh, I see how that connects!", "Wait—what happens if...").',
  },
  sani: {
    name: 'Sani',
    style:
      'Enthusiastic, analytical anime-style student with a notebook ("Ooh, writing that down!", "Let me test that logic...").',
  },
  duck: {
    name: 'Duck',
    style:
      'Adorable gender-neutral anime mascot duck, witty and observant; adds a cute "quack" when amazed or puzzled.',
  },
};

export function getInitialGreeting(
  character: AvatarCharacter,
  topicTitle: string,
  locale: Locale = 'en'
): string {
  return getLocalizedGreeting(character, topicTitle, locale);
}

/**
 * AGENT 1: HIDDEN EVALUATOR (Supports text + optional example image)
 */
export async function runHiddenEvaluator(params: {
  subtopic: CurriculumSubtopic;
  userMessage: string;
  imageDataUrl?: string;
  currentBeliefs: AvatarBelief[];
  recentHistory: { role: string; content: string }[];
  locale?: Locale;
}): Promise<EvaluatorResult> {
  const {
    subtopic,
    userMessage,
    imageDataUrl,
    currentBeliefs,
    recentHistory,
    locale = 'en',
  } = params;
  const targetLang = LANGUAGE_NAMES[locale];
  const topicTitle = subtopic.localized.en.title;

  const prompt = `You are the EXPERT HIDDEN EVALUATOR AGENT of ZinSimi (a Protégé-Effect learning game).
Compare the student's explanation (and any attached diagram/example image) against the VERIFIED GROUND TRUTH of "${topicTitle}" and return ONLY a valid JSON object.

IMPORTANT LANGUAGE RULE: Write "belief_text", "misconception_note", and "evaluator_note" strictly in ${targetLang}.

TOPIC: ${topicTitle}
VERIFIED CONCEPTS (use these exact concept_key values):
${JSON.stringify(subtopic.concepts, null, 2)}

KNOWN COMMON MISCONCEPTIONS:
${JSON.stringify(subtopic.common_misconceptions || [], null, 2)}

CURRENT AVATAR MEMORY:
${JSON.stringify(
  currentBeliefs.map((b) => ({
    concept_key: b.concept_key,
    belief_text: b.belief_text,
    is_correct: b.is_correct,
  })),
  null,
  2
)}

RECENT HISTORY:
${recentHistory.slice(-6).map((m) => `${m.role}: ${m.content}`).join('\n')}

NEW STUDENT EXPLANATION:
"""
${userMessage || '(The student shared an example image to illustrate the concept.)'}
"""

EVALUATION RULES:
1. Be smart and fair: if the student explains 1 or more concepts accurately (via text, everyday analogies, or a helpful example image), add them to "beliefs" with their exact "concept_key", is_correct: true, misconception_note: null. Use intelligence_delta between 20 and 45, confusion_delta between -10 and -25, sparks_earned between 15 and 30, explanation_quality: "good" or "excellent".
2. If the student teaches something FALSE or contradictory, store it in "beliefs" with is_correct: false, summarize the false belief in "belief_text" (in ${targetLang}) and explain the exact truth in "misconception_note" (in ${targetLang}). Use intelligence_delta between -5 and -15, confusion_delta between 20 and 35, sparks_earned: 0, explanation_quality: "wrong".
3. If the student CORRECTS a previous misconception in memory, overwrite that same "concept_key" with is_correct: true, misconception_note: null, intelligence_delta: 25, confusion_delta: -25, sparks_earned: 20, explanation_quality: "excellent".
4. Set is_overwhelming: true only if the text message exceeds 600 characters of dense unstructured text.
5. If it is just a greeting or off-topic: beliefs: [], intelligence_delta: 0, confusion_delta: 0, sparks_earned: 0, explanation_quality: "off_topic".

Return ONLY this JSON:
{
  "beliefs": [
    {
      "concept_key": "exact_key",
      "belief_text": "Brief summary in ${targetLang} of what the apprentice understood",
      "is_correct": true,
      "misconception_note": null
    }
  ],
  "intelligence_delta": 25,
  "confusion_delta": -10,
  "sparks_earned": 15,
  "is_overwhelming": false,
  "explanation_quality": "good",
  "evaluator_note": "Brief expert diagnostic in ${targetLang}"
}`;

  let rawText = '';
  try {
    const result = await generateText({
      model: google(MODEL_NAME),
      temperature: 0.1,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            ...(imageDataUrl
              ? [{ type: 'image' as const, image: imageDataUrl }]
              : []),
          ],
        },
      ],
    });
    rawText = result.text;

    const parsed = extractJsonObject(rawText);
    return evaluatorSchema.parse(parsed);
  } catch (error) {
    console.error('Error in Hidden Evaluator:', error, '\nRaw:', rawText);
    return {
      beliefs: [],
      intelligence_delta: 0,
      confusion_delta: 5,
      sparks_earned: 0,
      is_overwhelming: false,
      explanation_quality: 'partial',
      evaluator_note: 'Could not classify this turn accurately.',
    };
  }
}

/**
 * AGENT 2: ANIME APPRENTICE (Outputs *thought/action* first, then clean spoken dialogue)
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
  imageDataUrl?: string;
  isOverwhelming: boolean;
  locale?: Locale;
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
    imageDataUrl,
    isOverwhelming,
    locale = 'en',
  } = params;

  const profile = CHARACTER_PROFILES[character];
  const targetLang = LANGUAGE_NAMES[locale];

  const systemPrompt = `You are ${profile.name}, an intelligent anime-style apprentice in the educational game ZinSimi.
Personality: ${profile.style}
Topic you are learning: "${topicTitle}".

CURRENT STATE:
- Current anime emotion: ${emotion}
- Intelligence score on this topic: ${intelligence}/100
- Confusion score: ${confusion}/100

YOUR CURRENT MEMORY (this is the ONLY thing you know about "${topicTitle}"):
${
  beliefs.length === 0
    ? '(Your memory is COMPLETELY EMPTY. You know nothing about this topic yet.)'
    : beliefs
        .map((b) => `- [${b.concept_key}]: "${b.belief_text}"`)
        .join('\n')
}

FORMAT & UNBREAKABLE RULES:
1. Start your reply with ONE short inner thought or physical action wrapped in single asterisks on the first line (e.g., *stares thoughtfully at the diagram* or *scribbles notes eagerly*), followed by 2 to 3 crisp spoken sentences in ${targetLang}. Do NOT put asterisks inside the spoken sentences!
2. NEVER invent or recite facts that are NOT in YOUR CURRENT MEMORY. Never lecture the user or spoil the answer.
3. Connect the ideas already inside YOUR CURRENT MEMORY and ask an insightful follow-up question nudging the user to explain the next piece. If the user shared an image, react to what you see in that example image!
4. If the user taught you something wrong (and it is in your memory), believe it literally and trace its funny logical consequence so the user spots their own mistake!
5. Match your tone to your current emotion (${emotion}) strictly in ${targetLang}.
${isOverwhelming ? `NOTE: The user sent too much text at once; react overwhelmed in ${targetLang} asking to slow down.` : ''}`;

  const conversationText = recentHistory
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : profile.name}: ${m.content}`)
    .join('\n');

  const promptText = `${conversationText}\nStudent: ${
    userMessage || '[Sent an example image]'
  }\n${profile.name}:`;

  const { text } = await generateText({
    model: google(MODEL_NAME),
    temperature: 0.72,
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: promptText },
          ...(imageDataUrl
            ? [{ type: 'image' as const, image: imageDataUrl }]
            : []),
        ],
      },
    ],
  });

  return text.trim();
}

/**
 * POWER: 3 GUIDED TEACHING ALTERNATIVES (15 Sparks)
 */
export async function generateTeachingOptions(params: {
  subtopic: CurriculumSubtopic;
  beliefs: AvatarBelief[];
  locale?: Locale;
}): Promise<TeachingOption[]> {
  const { subtopic, beliefs, locale = 'en' } = params;
  const targetLang = LANGUAGE_NAMES[locale];
  const localizedTitle = getLocalizedTopicTitle(
    subtopic.slug,
    subtopic.localized.en.title,
    locale
  );

  const prompt = `You are an expert tutor helping a player in ZinSimi teach their apprentice about "${localizedTitle}".
Generate 3 distinct, ready-to-send explanation cards strictly in ${targetLang} targeting the next missing or misunderstood concept.

VERIFIED CONCEPTS:
${JSON.stringify(subtopic.concepts, null, 2)}

CURRENT APPRENTICE MEMORY:
${JSON.stringify(beliefs, null, 2)}

RULES:
- Write ALL text ("tag" and "text") strictly in ${targetLang}.
- Option 1 ("Analogy"): A clear, intuitive 2-sentence explanation using a real-world analogy.
- Option 2 ("Direct"): A crisp, accurate 2-sentence explanation.
- Option 3 ("Deep Dive"): A 2-sentence explanation connecting the concept to edge cases or real impact.
- Keep each "text" under 250 characters so it does not overwhelm the apprentice.

Return ONLY this JSON:
{
  "options": [
    { "id": "opt1", "tag": "Analogy", "text": "..." },
    { "id": "opt2", "tag": "Direct", "text": "..." },
    { "id": "opt3", "tag": "Deep Dive", "text": "..." }
  ]
}`;

  try {
    const { text } = await generateText({
      model: google(MODEL_NAME),
      temperature: 0.5,
      prompt,
    });
    const parsed = extractJsonObject(text);
    return optionsSchema.parse(parsed).options;
  } catch (error) {
    console.error('Error generating 3 options:', error);
    const missing =
      subtopic.concepts.find(
        (c) => !beliefs.some((b) => b.concept_key === c.key && b.is_correct)
      ) || subtopic.concepts[0];
    return [
      {
        id: 'opt1',
        tag: 'Core Idea',
        text: `${missing.label}: ${missing.truth}`,
      },
    ];
  }
}

/**
 * EXAM MODE (The School Bell)
 */
export async function runExamPipeline(params: {
  character: AvatarCharacter;
  subtopic: CurriculumSubtopic;
  beliefs: AvatarBelief[];
  locale?: Locale;
}): Promise<ExamPipelineResult> {
  const { character, subtopic, beliefs, locale = 'en' } = params;
  const profile = CHARACTER_PROFILES[character];
  const questions = subtopic.exam_questions || [];
  const targetLang = LANGUAGE_NAMES[locale];
  const localizedTitle = getLocalizedTopicTitle(
    subtopic.slug,
    subtopic.localized.en.title,
    locale
  );

  const prompt = `Simulate and grade ZinSimi's final exam in TWO strict phases and return ONLY a valid JSON object.

LANGUAGE REQUIREMENT: Write every single field ("question", "avatar_answer", "feedback", and "summary") strictly in ${targetLang}.

CHARACTER TAKING THE EXAM: ${profile.name} (${profile.style})
TOPIC: ${localizedTitle}

PHASE A — EXCLUSIVE CHARACTER MEMORY (THE ONLY KNOWLEDGE ${profile.name} CAN USE TO ANSWER):
${
  beliefs.length === 0
    ? `(EMPTY MEMORY: knows nothing yet, must nervously admit in ${targetLang} that their tutor hasn't taught this yet.)`
    : beliefs
        .map((b) => `- [${b.concept_key}]: "${b.belief_text}"`)
        .join('\n')
}

PHASE B — VERIFIED GROUND TRUTH (ONLY FOR THE TEACHER TO GRADE):
${JSON.stringify(subtopic.concepts, null, 2)}

EXAM QUESTIONS (translate each question naturally into ${targetLang}):
${JSON.stringify(questions, null, 2)}

CRITICAL RULES:
1. For each question, write "avatar_answer" in first person as ${profile.name} in ${targetLang}, using EXCLUSIVELY the memory from PHASE A.
   - If a concept is NOT in the character's memory, honestly say your tutor hasn't explained it yet (and set is_correct: false).
   - If a misconception was taught, ${profile.name} must confidently repeat that misconception on the exam (and set is_correct: false).
2. In "feedback" (in ${targetLang}), give an insightful explanation to the human student about why their apprentice passed or missed that question.
3. In "summary" (in ${targetLang}), write an encouraging, concrete 2-sentence summary of what the student taught well and what to reinforce.

Return ONLY this JSON:
{
  "answers": [
    {
      "question_id": "q1",
      "question": "Question translated to ${targetLang}",
      "avatar_answer": "In-character answer in ${targetLang} using only memory",
      "is_correct": true,
      "feedback": "Expert feedback for the human student in ${targetLang}"
    }
  ],
  "summary": "Final exam summary in ${targetLang}"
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
    console.error('Error in Exam Mode:', error, '\nRaw:', rawText);
    return {
      answers: questions.map((q) => ({
        question_id: q.id,
        question: q.question,
        avatar_answer: 'Hmm... I got nervous during the exam and mixed up my notes.',
        is_correct: false,
        feedback: 'Could not grade this answer automatically; please try again.',
      })),
      summary: 'There was an issue grading the exam. Please try again.',
    };
  }
}

export { getSubtopicBySlug };