'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  Brain,
  CheckCircle2,
  Flame,
  GraduationCap,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Search,
  Send,
  Shovel,
  Sparkles,
  X,
  XCircle,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import AnimeAvatar, { EMOTION_META } from './AnimeAvatar';
import TopicVisualizer from './TopicVisualizer';
import type {
  AvatarCharacter,
  AvatarEmotion,
  GameSession,
  Topic,
} from '@/lib/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  emotion_after?: AvatarEmotion | null;
  delta?: {
    intelligence: number;
    confusion: number;
    sparks: number;
    quality: string;
  };
}

interface ActiveTopicInfo {
  id: string;
  slug: string;
  title: string;
  category: string;
  difficulty: string;
  description: string;
  conceptCount?: number;
}

interface ToolFeedback {
  tool: 'lupa' | 'bombilla' | 'pala';
  costCharged: number;
  title: string;
  description?: string;
  hint?: string;
  message?: string;
  foundErrors?: boolean;
  notes?: { concept_key: string; belief_text: string }[];
  errors?: {
    concept_key: string;
    belief_text: string;
    misconception_note: string;
  }[];
}

interface ExamAnswer {
  question_id: string;
  question: string;
  avatar_answer: string;
  is_correct: boolean;
  feedback: string;
}

interface ExamResult {
  id: string;
  score: number;
  total_questions: number;
  passed: boolean;
  answers: ExamAnswer[];
  summary: string;
}

const CHARACTER_OPTIONS: {
  id: AvatarCharacter;
  name: string;
  role: string;
  defaultColor: string;
  colors: { label: string; hex: string }[];
}[] = [
  {
    id: 'alex',
    name: 'Alex',
    role: 'Aprendiz curioso',
    defaultColor: '#F5D0A9',
    colors: [
      { label: 'Claro', hex: '#FDE2C8' },
      { label: 'Cálido', hex: '#F5D0A9' },
      { label: 'Trigueño', hex: '#D99B66' },
      { label: 'Canela', hex: '#A86B3E' },
      { label: 'Oscuro', hex: '#6F4327' },
    ],
  },
  {
    id: 'sani',
    name: 'Sani',
    role: 'Aprendiz aplicada',
    defaultColor: '#FDE2C8',
    colors: [
      { label: 'Claro', hex: '#FDE2C8' },
      { label: 'Cálido', hex: '#F5D0A9' },
      { label: 'Trigueño', hex: '#D99B66' },
      { label: 'Canela', hex: '#A86B3E' },
      { label: 'Oscuro', hex: '#6F4327' },
    ],
  },
  {
    id: 'duck',
    name: 'Pato',
    role: 'Mascota sin género',
    defaultColor: '#FFD54F',
    colors: [
      { label: 'Amarillo', hex: '#FFD54F' },
      { label: 'Nieve', hex: '#F8FAFC' },
      { label: 'Celeste', hex: '#7DD3FC' },
      { label: 'Lavanda', hex: '#D8B4FE' },
      { label: 'Dorado', hex: '#F59E0B' },
    ],
  },
];

const DIFFICULTY_BADGE: Record<string, string> = {
  basico: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  intermedio: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  avanzado: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export default function GameArena() {
  // Estado del Lobby
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [selectedCharacter, setSelectedCharacter] =
    useState<AvatarCharacter>('duck');
  const [selectedColor, setSelectedColor] = useState<string>('#FFD54F');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [previewEmotion, setPreviewEmotion] =
    useState<AvatarEmotion>('kawaii');
  const [startingGame, setStartingGame] = useState(false);

  // Estado de la Partida Activa
  const [session, setSession] = useState<GameSession | null>(null);
  const [activeTopic, setActiveTopic] = useState<ActiveTopicInfo | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [usingTool, setUsingTool] = useState<string | null>(null);
  const [toolFeedback, setToolFeedback] = useState<ToolFeedback | null>(null);
  const [runningExam, setRunningExam] = useState(false);
  const [examResult, setExamResult] = useState<ExamResult | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    async function loadTopics() {
      try {
        const res = await fetch('/api/topics');
        const data = await res.json();
        if (Array.isArray(data.topics)) {
          setTopics(data.topics);
          if (data.topics.length > 0) {
            setSelectedTopicId(data.topics[0].id);
          }
        }
      } catch {
        setErrorBanner('No se pudieron cargar los temas desde el servidor.');
      } finally {
        setLoadingTopics(false);
      }
    }
    loadTopics();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const currentCharConfig =
    CHARACTER_OPTIONS.find((c) => c.id === selectedCharacter) ||
    CHARACTER_OPTIONS[2];

  function handleSelectCharacter(charId: AvatarCharacter) {
    setSelectedCharacter(charId);
    const found = CHARACTER_OPTIONS.find((c) => c.id === charId);
    if (found) setSelectedColor(found.defaultColor);
  }

  async function startSession(
    topicId = selectedTopicId,
    character = selectedCharacter,
    color = selectedColor
  ) {
    if (!topicId) return;
    setErrorBanner(null);
    setStartingGame(true);
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId,
          avatarCharacter: character,
          avatarColor: color,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo iniciar la sesión');
      }
      setSession(data.session);
      setActiveTopic(data.topic);
      setMessages(data.messages || []);
      setToolFeedback(null);
      setExamResult(null);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Error al iniciar la partida'
      );
    } finally {
      setStartingGame(false);
    }
  }

  async function handleSendMessage(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!session || !inputText.trim() || sending) return;

    const textToSend = inputText.trim();
    setInputText('');
    setErrorBanner(null);

    const tempUserMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setSending(true);

    try {
      const res = await fetch(`/api/sessions/${session.id}/teach`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al procesar tu explicación');
      }

      setSession(data.session);
      if (data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            ...data.reply,
            delta: data.delta,
          },
        ]);
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Error al enviar explicación'
      );
    } finally {
      setSending(false);
    }
  }

  async function handleUseTool(tool: 'lupa' | 'bombilla' | 'pala') {
    if (!session || usingTool || sending || runningExam) return;
    setErrorBanner(null);
    setUsingTool(tool);

    try {
      const res = await fetch(`/api/sessions/${session.id}/tools`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo activar la herramienta');
      }
      setSession(data.session);
      setToolFeedback({
        tool,
        costCharged: data.costCharged,
        ...data.result,
      });
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Error al usar herramienta'
      );
    } finally {
      setUsingTool(null);
    }
  }

  async function handleRunExam() {
    if (!session || runningExam || sending) return;
    setErrorBanner(null);
    setRunningExam(true);

    try {
      const res = await fetch(`/api/sessions/${session.id}/exam`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo realizar el examen');
      }
      setSession(data.session);
      setExamResult(data.exam);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Error al ejecutar el examen'
      );
    } finally {
      setRunningExam(false);
    }
  }

  function handleResetToLobby() {
    setSession(null);
    setActiveTopic(null);
    setMessages([]);
    setToolFeedback(null);
    setExamResult(null);
    setErrorBanner(null);
  }

  // =========================================================================
  // PANTALLA 1: LOBBY DE SELECCIÓN (PERSONAJE + TONO + TEMA + DEMO 1-CLIC)
  // =========================================================================
  if (!session || !activeTopic) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <header className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-slate-800/80 pb-6 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                ConstructEd 2026 · Efecto Protégé + Cerebro Dividido
              </div>
              <h1 className="mt-2 bg-gradient-to-r from-amber-300 via-cyan-300 to-violet-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
                ZinSimi
              </h1>
              <p className="mt-1 max-w-xl text-sm text-slate-400 sm:text-base">
                No le pidas respuestas a la IA: <strong className="text-slate-200">enséñale tú desde cero</strong>. Tu aprendiz solo sabe lo que le explicas — si fallas, se confunde; si dominas el tema, desbloquea su Modo PRO y aprueba el examen.
              </p>
            </div>

            <button
              type="button"
              disabled={startingGame || topics.length === 0}
              onClick={() =>
                startSession(topics[0]?.id, 'duck', '#FFD54F')
              }
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-50"
            >
              {startingGame ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4 fill-current" />
              )}
              Demo Rápida en 1 Clic
            </button>
          </header>

          {errorBanner && (
            <div className="mb-6 flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-3 text-sm text-rose-200">
              <span>{errorBanner}</span>
              <button type="button" onClick={() => setErrorBanner(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Panel Izquierdo: Personalización del Avatar */}
            <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                1. Elige y personaliza a tu aprendiz
              </h2>

              {/* Preview en vivo */}
              <div className="my-5 flex flex-col items-center rounded-2xl border border-slate-800/80 bg-slate-950/70 py-5">
                <AnimeAvatar
                  character={selectedCharacter}
                  color={selectedColor}
                  emotion={previewEmotion}
                  size="md"
                />
                {/* Botoncitos para probar expresiones en el lobby */}
                <div className="mt-4 flex flex-wrap justify-center gap-1.5 px-3">
                  {(
                    [
                      'aburrido',
                      'aprendiendo',
                      'kawaii',
                      'confundido',
                      'inteligente_pro',
                    ] as AvatarEmotion[]
                  ).map((emo) => (
                    <button
                      key={emo}
                      type="button"
                      onClick={() => setPreviewEmotion(emo)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                        previewEmotion === emo
                          ? 'bg-cyan-500 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {EMOTION_META[emo].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selector de 3 personajes */}
              <div className="grid grid-cols-3 gap-2.5">
                {CHARACTER_OPTIONS.map((char) => {
                  const active = selectedCharacter === char.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => handleSelectCharacter(char.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-cyan-400 bg-cyan-500/15 shadow-md shadow-cyan-500/10'
                          : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-bold text-slate-100">{char.name}</div>
                      <div className="text-[11px] text-slate-400">{char.role}</div>
                    </button>
                  );
                })}
              </div>

              {/* Selector de tono de piel / plumaje */}
              <div className="mt-5">
                <div className="mb-2 text-xs font-semibold text-slate-400">
                  {selectedCharacter === 'duck'
                    ? 'Color de plumaje del Pato'
                    : `Tono de piel de ${currentCharConfig.name}`}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {currentCharConfig.colors.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.label}
                      onClick={() => setSelectedColor(swatch.hex)}
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        selectedColor === swatch.hex
                          ? 'scale-110 border-cyan-400 ring-2 ring-cyan-400/40'
                          : 'border-slate-700 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Panel Derecho: Selección de Tema */}
            <section className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-7">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  2. Selecciona qué le vas a enseñar hoy
                </h2>

                {loadingTopics ? (
                  <div className="mt-10 flex items-center justify-center gap-2 text-slate-400">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Cargando temario verificado desde Supabase...
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {topics.map((topic) => {
                      const active = selectedTopicId === topic.id;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => setSelectedTopicId(topic.id)}
                          className={`w-full rounded-2xl border p-4 text-left transition ${
                            active
                              ? 'border-violet-400 bg-violet-500/15 shadow-lg shadow-violet-500/10'
                              : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-base font-bold text-slate-100">
                              {topic.title}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300">
                                {topic.category}
                              </span>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                                  DIFFICULTY_BADGE[topic.difficulty] ||
                                  'border-slate-700 text-slate-300'
                                }`}
                              >
                                {topic.difficulty}
                              </span>
                            </div>
                          </div>
                          <p className="mt-1.5 text-sm text-slate-400">
                            {topic.description}
                          </p>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {topic.concepts?.map((c) => (
                              <span
                                key={c.key}
                                className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] text-slate-400 border border-slate-800"
                              >
                                #{c.label}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-slate-800/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-slate-400">
                  Arrancas con <strong className="text-amber-300">30 Chispas ⚡</strong> gratis para usar{' '}
                  <strong className="text-slate-200">Lupa, Bombilla y Pala</strong>.
                </div>
                <button
                  type="button"
                  disabled={!selectedTopicId || startingGame}
                  onClick={() => startSession()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:opacity-50"
                >
                  {startingGame ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Despertando aprendiz...
                    </>
                  ) : (
                    <>
                      <GraduationCap className="h-4 w-4" />
                      ¡Empezar a Enseñar a {currentCharConfig.name}!
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // PANTALLA 2: ARENA DE JUEGO ACTIVA (AVATAR + VISUALIZADOR + CHAT + TOOLS)
  // =========================================================================
  const displayedEmotion: AvatarEmotion = runningExam
    ? 'miedoso'
    : sending
    ? 'pensativo'
    : session.emotion;

  const avatarName =
    CHARACTER_OPTIONS.find((c) => c.id === session.avatar_character)?.name ||
    'Aprendiz';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-3 py-4 sm:px-6">
        {/* Barra Superior */}
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="bg-gradient-to-r from-amber-300 to-cyan-300 bg-clip-text text-xl font-extrabold text-transparent">
              ZinSimi
            </span>
            <span className="hidden h-4 w-px bg-slate-700 sm:inline-block" />
            <div>
              <div className="text-sm font-bold text-slate-100">
                {activeTopic.title}
              </div>
              <div className="text-[11px] text-slate-400">
                Enseñando a <strong className="text-cyan-300">{avatarName}</strong> ·{' '}
                {activeTopic.category}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
              <Zap className="h-3.5 w-3.5 fill-current" />
              {session.sparks} Chispas
            </div>
            <div className="flex items-center gap-1 rounded-full border border-pink-400/40 bg-pink-500/15 px-3 py-1 text-xs font-bold text-pink-300">
              <Flame className="h-3.5 w-3.5" />
              Racha {session.streak}
            </div>
            <button
              type="button"
              onClick={handleResetToLobby}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Cambiar Tema
            </button>
          </div>
        </header>

        {errorBanner && (
          <div className="mb-3 flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-2.5 text-xs text-rose-200">
            <span>{errorBanner}</span>
            <button type="button" onClick={() => setErrorBanner(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Layout Principal: Izquierda Avatar + Derecha Chat */}
        <div className="grid flex-1 gap-4 lg:grid-cols-12">
          {/* COLUMNA IZQUIERDA: Escenario del Avatar, Barras y Herramientas */}
          <aside className="flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-4 lg:col-span-5">
            {/* Escenario del Avatar */}
            <div className="flex flex-col items-center rounded-2xl border border-slate-800/80 bg-gradient-to-b from-slate-900 to-slate-950 px-4 py-5">
              <AnimeAvatar
                character={session.avatar_character}
                color={session.avatar_color}
                emotion={displayedEmotion}
                size="lg"
              />
              <p className="mt-2 text-center text-xs text-slate-400">
                {runningExam
                  ? `${avatarName} está rindiendo el examen usando solo lo que le enseñaste...`
                  : sending
                  ? `${avatarName} está procesando tu explicación...`
                  : EMOTION_META[displayedEmotion].tagline}
              </p>
            </div>

            {/* Barras de Inteligencia y Confusión */}
            <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-emerald-300">
                    <Brain className="h-3.5 w-3.5" />
                    Nivel de Inteligencia
                  </span>
                  <span className="font-mono text-slate-200">
                    {session.intelligence_score}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-300"
                    initial={false}
                    animate={{ width: `${session.intelligence_score}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-rose-300">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Nivel de Confusión
                  </span>
                  <span className="font-mono text-slate-200">
                    {session.confusion_score}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-orange-400 to-rose-500"
                    initial={false}
                    animate={{ width: `${session.confusion_score}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  />
                </div>
              </div>
            </div>

            {/* Simulador Animado del Tema */}
            <TopicVisualizer
              slug={activeTopic.slug}
              intelligence={session.intelligence_score}
              confusion={session.confusion_score}
            />

            {/* Cinturón de Herramientas (sin paga: solo Chispas ganadas) */}
            <div className="mt-auto space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Herramientas del Tutor (Canjeables con Chispas)
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={!!usingTool || sending || runningExam}
                  onClick={() => handleUseTool('lupa')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-sky-500/30 bg-sky-950/40 p-2.5 text-center transition hover:bg-sky-900/50 disabled:opacity-50"
                >
                  {usingTool === 'lupa' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-sky-300" />
                  ) : (
                    <Search className="h-4 w-4 text-sky-300" />
                  )}
                  <span className="text-xs font-bold text-slate-100">Lupa</span>
                  <span className="text-[10px] text-amber-300">10 ⚡ Notas</span>
                </button>

                <button
                  type="button"
                  disabled={!!usingTool || sending || runningExam}
                  onClick={() => handleUseTool('bombilla')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-950/40 p-2.5 text-center transition hover:bg-amber-900/50 disabled:opacity-50"
                >
                  {usingTool === 'bombilla' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                  ) : (
                    <Lightbulb className="h-4 w-4 text-amber-300" />
                  )}
                  <span className="text-xs font-bold text-slate-100">
                    Bombilla
                  </span>
                  <span className="text-[10px] text-amber-300">15 ⚡ Pista</span>
                </button>

                <button
                  type="button"
                  disabled={!!usingTool || sending || runningExam}
                  onClick={() => handleUseTool('pala')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-950/40 p-2.5 text-center transition hover:bg-rose-900/50 disabled:opacity-50"
                >
                  {usingTool === 'pala' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-rose-300" />
                  ) : (
                    <Shovel className="h-4 w-4 text-rose-300" />
                  )}
                  <span className="text-xs font-bold text-slate-100">Pala</span>
                  <span className="text-[10px] text-amber-300">
                    20 ⚡ Excavar
                  </span>
                </button>
              </div>

              {/* Botón El Timbre (Mandar al Examen) */}
              <button
                type="button"
                disabled={runningExam || sending}
                onClick={handleRunExam}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-violet-500/20 transition hover:brightness-110 disabled:opacity-50"
              >
                {runningExam ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Rindiendo Examen...
                  </>
                ) : (
                  <>
                    <Bell className="h-4 w-4" />
                    Tocar El Timbre · Mandar a {avatarName} al Examen
                  </>
                )}
              </button>
            </div>
          </aside>

          {/* COLUMNA DERECHA: Panel de Herramienta + Chat de Enseñanza */}
          <main className="flex h-[78vh] flex-col rounded-3xl border border-slate-800 bg-slate-900/60 lg:col-span-7 lg:h-[82vh]">
            {/* Resultado de Herramienta (Lupa / Bombilla / Pala) */}
            <AnimatePresence>
              {toolFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="m-4 mb-0 rounded-2xl border border-cyan-500/40 bg-slate-950/90 p-4 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wide text-cyan-300">
                        {toolFeedback.title}
                        {toolFeedback.costCharged === 0
                          ? ' · Gratis'
                          : ` · -${toolFeedback.costCharged} ⚡`}
                      </div>
                      {toolFeedback.hint && (
                        <p className="mt-1 text-sm text-slate-200">
                          {toolFeedback.hint}
                        </p>
                      )}
                      {toolFeedback.description && (
                        <p className="mt-1 text-xs text-slate-400">
                          {toolFeedback.description}
                        </p>
                      )}
                      {toolFeedback.message && (
                        <p className="mt-1 text-sm text-slate-200">
                          {toolFeedback.message}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setToolFeedback(null)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Notas de la Lupa */}
                  {toolFeedback.notes && toolFeedback.notes.length > 0 && (
                    <ul className="mt-2.5 space-y-1.5">
                      {toolFeedback.notes.map((n) => (
                        <li
                          key={n.concept_key}
                          className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
                        >
                          <span className="font-mono font-bold text-sky-300">
                            [{n.concept_key}]:
                          </span>{' '}
                          {n.belief_text}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Errores desenterrados por La Pala */}
                  {toolFeedback.errors && toolFeedback.errors.length > 0 && (
                    <ul className="mt-2.5 space-y-2">
                      {toolFeedback.errors.map((err) => (
                        <li
                          key={err.concept_key}
                          className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs"
                        >
                          <div className="font-bold text-rose-300">
                            Error encontrado en [{err.concept_key}]
                          </div>
                          <div className="mt-1 text-slate-300">
                            <strong>{avatarName} creyó:</strong> &ldquo;{err.belief_text}&rdquo;
                          </div>
                          <div className="mt-1 text-amber-200">
                            <strong>Diagnóstico:</strong> {err.misconception_note}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Historial del Chat */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${
                      isUser ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? 'rounded-br-sm bg-cyan-500 font-medium text-slate-950'
                          : 'rounded-bl-sm border border-slate-800 bg-slate-950/90 text-slate-100'
                      }`}
                    >
                      {!isUser && (
                        <div className="mb-1 flex items-center gap-2 text-[11px] font-bold text-cyan-300">
                          <span>{avatarName}</span>
                          {msg.emotion_after && (
                            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-normal text-slate-300">
                              {EMOTION_META[msg.emotion_after]?.label}
                            </span>
                          )}
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>

                    {/* Etiquetas de feedback instantáneo */}
                    {msg.delta && (
                      <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                        {msg.delta.intelligence !== 0 && (
                          <span
                            className={`rounded-full px-2 py-0.5 ${
                              msg.delta.intelligence > 0
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-rose-500/15 text-rose-300'
                            }`}
                          >
                            {msg.delta.intelligence > 0 ? '+' : ''}
                            {msg.delta.intelligence}% Inteligencia
                          </span>
                        )}
                        {msg.delta.confusion > 0 && (
                          <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-rose-300">
                            +{msg.delta.confusion}% Confusión
                          </span>
                        )}
                        {msg.delta.sparks > 0 && (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-300">
                            +{msg.delta.sparks} ⚡ Chispas
                          </span>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {sending && (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
                  {avatarName} está anotando y pensando...
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Caja de Envío */}
            <form
              onSubmit={handleSendMessage}
              className="border-t border-slate-800 bg-slate-950/60 p-3 sm:p-4"
            >
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder={`Explícale "${activeTopic.title}" a ${avatarName} con tus propias palabras y ejemplos... (Enter para enviar)`}
                  className="flex-1 resize-none rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || sending || runningExam}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-4 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Enseñar</span>
                </button>
              </div>
              <div className="mt-1.5 text-[11px] text-slate-500">
                Tip: Si envías explicaciones muy largas de golpe, {avatarName} se puede abrumar. ¡Ve paso a paso!
              </div>
            </form>
          </main>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MODAL DE RESULTADO DEL EXAMEN (EL TIMBRE)                         */}
      {/* ================================================================= */}
      <AnimatePresence>
        {examResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <AnimeAvatar
                    character={session.avatar_character}
                    color={session.avatar_color}
                    emotion={session.emotion}
                    size="sm"
                  />
                  <div>
                    <span
                      className={`inline-block rounded-full px-3 py-0.5 text-xs font-extrabold uppercase ${
                        examResult.passed
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {examResult.passed
                        ? '¡Examen Aprobado! Modo PRO'
                        : 'Aún falta reforzar'}
                    </span>
                    <h3 className="mt-1 text-2xl font-extrabold text-slate-100">
                      Resultado: {examResult.score} / {examResult.total_questions}
                    </h3>
                    <p className="mt-1 text-sm text-slate-300">
                      {examResult.summary}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setExamResult(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {examResult.answers.map((item, idx) => (
                  <div
                    key={item.question_id || idx}
                    className={`rounded-2xl border p-4 ${
                      item.is_correct
                        ? 'border-emerald-500/40 bg-emerald-950/25'
                        : 'border-rose-500/40 bg-rose-950/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-bold text-slate-100">
                        {idx + 1}. {item.question}
                      </div>
                      {item.is_correct ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                      )}
                    </div>
                    <div className="mt-2 rounded-xl bg-slate-950/70 p-2.5 text-xs text-slate-200">
                      <strong className="text-cyan-300">
                        {avatarName} respondió:
                      </strong>{' '}
                      &ldquo;{item.avatar_answer}&rdquo;
                    </div>
                    <p className="mt-2 text-xs text-slate-300">
                      <strong className="text-amber-300">
                        Diagnóstico para ti:
                      </strong>{' '}
                      {item.feedback}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setExamResult(null)}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-100 hover:bg-slate-700"
                >
                  Seguir Enseñando
                </button>
                <button
                  type="button"
                  onClick={handleResetToLobby}
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:brightness-110"
                >
                  Elegir Otro Tema
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}