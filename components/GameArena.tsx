'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  Brain,
  Cat,
  CheckCircle2,
  Flame,
  Globe,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Loader2,
  Music,
  Play,
  Rocket,
  RotateCcw,
  Search,
  Send,
  Shovel,
  Sparkles,
  VolumeX,
  X,
  XCircle,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import AnimeAvatar, {
  type AvatarAccessory,
  type AvatarEmote,
} from './AnimeAvatar';
import TopicVisualizer from './TopicVisualizer';
import { SUPPORTED_LOCALES, TRANSLATIONS } from '@/lib/i18n';
import { lofiPlayer } from '@/lib/lofi-audio';
import type {
  AvatarCharacter,
  AvatarEmotion,
  GameSession,
  Locale,
  Topic,
} from '@/lib/types';

type SceneTheme = 'space' | 'cats' | 'study';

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
  tool: 'lupa' | 'bombilla' | 'pala' | 'opciones';
  costCharged: number;
  title: string;
  description?: string;
  hint?: string;
  message?: string;
  foundErrors?: boolean;
  notes?: { concept_key: string; belief_text: string }[];
  options?: { id: string; tag: string; text: string }[];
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

const CHARACTER_SWATCHES: Record<
  AvatarCharacter,
  { defaultColor: string; colors: { label: string; hex: string }[] }
> = {
  alex: {
    defaultColor: '#F5D0A9',
    colors: [
      { label: 'Porcelain', hex: '#FDE2C8' },
      { label: 'Warm', hex: '#F5D0A9' },
      { label: 'Tan', hex: '#D99B66' },
      { label: 'Cinnamon', hex: '#A86B3E' },
      { label: 'Deep', hex: '#6F4327' },
    ],
  },
  sani: {
    defaultColor: '#FDE2C8',
    colors: [
      { label: 'Porcelain', hex: '#FDE2C8' },
      { label: 'Warm', hex: '#F5D0A9' },
      { label: 'Tan', hex: '#D99B66' },
      { label: 'Cinnamon', hex: '#A86B3E' },
      { label: 'Deep', hex: '#6F4327' },
    ],
  },
  duck: {
    defaultColor: '#FFD54F',
    colors: [
      { label: 'Sunny', hex: '#FFD54F' },
      { label: 'Snow', hex: '#F8FAFC' },
      { label: 'Sky', hex: '#7DD3FC' },
      { label: 'Lavender', hex: '#D8B4FE' },
      { label: 'Amber', hex: '#F59E0B' },
    ],
  },
};

const DIFFICULTY_BADGE: Record<string, string> = {
  basico: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  intermedio: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  avanzado: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

const EXTRA_LABELS: Record<
  Locale,
  {
    optionsName: string;
    optionsCost: string;
    useOptionBtn: string;
    accessoryLabel: string;
    accNone: string;
    accCrown: string;
    accHeadphones: string;
    accBowtie: string;
    sceneSpace: string;
    sceneCats: string;
    sceneStudy: string;
    musicOn: string;
    musicOff: string;
    emoteWave: string;
    emoteCheer: string;
    emotePonder: string;
    emoteFlex: string;
  }
> = {
  en: {
    optionsName: '3 Options',
    optionsCost: '15 ⚡ Cards',
    useOptionBtn: 'Teach This',
    accessoryLabel: 'Accessory',
    accNone: 'None',
    accCrown: '👑 Crown',
    accHeadphones: '🎧 Headset',
    accBowtie: '🎀 Bowtie',
    sceneSpace: 'Space',
    sceneCats: 'Kawaii Cats',
    sceneStudy: 'Cyber Study',
    musicOn: 'Lo-Fi On',
    musicOff: 'Lo-Fi Music',
    emoteWave: '👋 Wave',
    emoteCheer: '🎉 Cheer',
    emotePonder: '🤔 Ponder',
    emoteFlex: '😎 PRO Pose',
  },
  es: {
    optionsName: '3 Opciones',
    optionsCost: '15 ⚡ Cartas',
    useOptionBtn: 'Enseñar Esto',
    accessoryLabel: 'Accesorio',
    accNone: 'Ninguno',
    accCrown: '👑 Corona',
    accHeadphones: '🎧 Audífonos',
    accBowtie: '🎀 Moño',
    sceneSpace: 'Espacio',
    sceneCats: 'Gatitos',
    sceneStudy: 'Estudio',
    musicOn: 'Lo-Fi Activo',
    musicOff: 'Música Lo-Fi',
    emoteWave: '👋 Saludar',
    emoteCheer: '🎉 Celebrar',
    emotePonder: '🤔 Pensar',
    emoteFlex: '😎 Modo PRO',
  },
  zh: {
    optionsName: '3个选项',
    optionsCost: '15 ⚡ 提示卡',
    useOptionBtn: '使用此讲解',
    accessoryLabel: '配饰',
    accNone: '无',
    accCrown: '👑 皇冠',
    accHeadphones: '🎧 耳机',
    accBowtie: '🎀 领结',
    sceneSpace: '星空宇宙',
    sceneCats: '萌猫乐园',
    sceneStudy: '赛博书房',
    musicOn: '音乐播放中',
    musicOff: '轻音乐',
    emoteWave: '👋 挥手',
    emoteCheer: '🎉 欢呼',
    emotePonder: '🤔 思考',
    emoteFlex: '😎 PRO姿势',
  },
  hi: {
    optionsName: '3 विकल्प',
    optionsCost: '15 ⚡ कार्ड',
    useOptionBtn: 'यह सिखाएँ',
    accessoryLabel: 'एक्सेसरी',
    accNone: 'कोई नहीं',
    accCrown: '👑 ताज',
    accHeadphones: '🎧 हेडफ़ोन',
    accBowtie: '🎀 बो-टाई',
    sceneSpace: 'अंतरिक्ष',
    sceneCats: 'प्यारी बिल्लियाँ',
    sceneStudy: 'साइबर स्टडी',
    musicOn: 'लो-फ़ाई चालू',
    musicOff: 'संगीत',
    emoteWave: '👋 नमस्ते',
    emoteCheer: '🎉 जश्न',
    emotePonder: '🤔 सोच',
    emoteFlex: '😎 PRO पोज़',
  },
  fr: {
    optionsName: '3 Options',
    optionsCost: '15 ⚡ Cartes',
    useOptionBtn: 'Enseigner',
    accessoryLabel: 'Accessoire',
    accNone: 'Aucun',
    accCrown: '👑 Couronne',
    accHeadphones: '🎧 Casque',
    accBowtie: '🎀 Nœud',
    sceneSpace: 'Espace',
    sceneCats: 'Chats Kawaii',
    sceneStudy: 'Studio',
    musicOn: 'Lo-Fi Actif',
    musicOff: 'Musique Lo-Fi',
    emoteWave: '👋 Coucou',
    emoteCheer: '🎉 Bravo',
    emotePonder: '🤔 Réfléchir',
    emoteFlex: '😎 Pose PRO',
  },
};

function AnimatedBackdrop({ scene }: { scene: SceneTheme }) {
  if (scene === 'space') {
    return (
      <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_top,#1e1b4b_0%,#090d16_55%,#030712_100%)]">
        {/* Nebulosas suaves */}
        <div className="absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute bottom-10 right-1/4 h-80 w-80 rounded-full bg-fuchsia-600/15 blur-3xl" />
        {/* Estrellas parpadeantes */}
        {[
          { top: '8%', left: '12%', s: 3, d: 2.2 },
          { top: '18%', left: '78%', s: 4, d: 3.1 },
          { top: '34%', left: '25%', s: 2.5, d: 2.6 },
          { top: '48%', left: '88%', s: 3.5, d: 1.9 },
          { top: '68%', left: '14%', s: 3, d: 2.8 },
          { top: '76%', left: '66%', s: 4, d: 3.4 },
          { top: '22%', left: '46%', s: 2.5, d: 2.1 },
          { top: '86%', left: '38%', s: 3, d: 2.5 },
        ].map((star, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              top: star.top,
              left: star.left,
              width: star.s,
              height: star.s,
            }}
            animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.4, 0.8] }}
            transition={{ duration: star.d, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
        {/* Planeta decorativo flotante */}
        <motion.div
          animate={{ y: [0, -14, 0], rotate: [0, 4, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-10 top-24 hidden opacity-35 lg:block"
        >
          <svg width="90" height="90" viewBox="0 0 90 90">
            <circle cx="45" cy="45" r="24" fill="#38bdf8" />
            <ellipse
              cx="45"
              cy="45"
              rx="40"
              ry="10"
              fill="none"
              stroke="#fde047"
              strokeWidth="3"
              transform="rotate(-18 45 45)"
            />
          </svg>
        </motion.div>
      </div>
    );
  }

  if (scene === 'cats') {
    return (
      <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_top,#3b0764_0%,#13091f_55%,#090d16_100%)]">
        <div className="absolute top-12 left-10 h-80 w-80 rounded-full bg-pink-500/20 blur-3xl" />
        <div className="absolute bottom-10 right-16 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl" />
        {/* Siluetas kawaii de gatitos y huellitas flotando */}
        {[
          { left: '8%', top: '18%', delay: 0 },
          { left: '84%', top: '22%', delay: 1.2 },
          { left: '15%', top: '74%', delay: 2.1 },
          { left: '80%', top: '70%', delay: 0.7 },
        ].map((item, idx) => (
          <motion.div
            key={idx}
            style={{ left: item.left, top: item.top }}
            animate={{ y: [0, -14, 0], rotate: [-4, 4, -4] }}
            transition={{
              duration: 4.5,
              delay: item.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute opacity-25"
          >
            <svg width="54" height="54" viewBox="0 0 60 60" fill="#f9a8d4">
              <polygon points="12,26 16,8 28,20" />
              <polygon points="48,26 44,8 32,20" />
              <circle cx="30" cy="34" r="18" />
              <circle cx="24" cy="32" r="2.2" fill="#1e1b4b" />
              <circle cx="36" cy="32" r="2.2" fill="#1e1b4b" />
              <polygon points="28,36 32,36 30,39" fill="#fb7185" />
            </svg>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_top,#0f172a_0%,#020617_80%)]">
      <div className="absolute top-0 left-1/3 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
    </div>
  );
}

export default function GameArena() {
  const [locale, setLocale] = useState<Locale>('en');
  const [scene, setScene] = useState<SceneTheme>('space');
  const [musicPlaying, setMusicPlaying] = useState(false);
  const t = TRANSLATIONS[locale];
  const extra = EXTRA_LABELS[locale];

  // Lobby state
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [selectedCharacter, setSelectedCharacter] =
    useState<AvatarCharacter>('duck');
  const [selectedColor, setSelectedColor] = useState<string>('#FFD54F');
  const [selectedAccessory, setSelectedAccessory] =
    useState<AvatarAccessory>('crown');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [previewEmotion, setPreviewEmotion] =
    useState<AvatarEmotion>('kawaii');
  const [startingGame, setStartingGame] = useState(false);

  // Active game state
  const [session, setSession] = useState<GameSession | null>(null);
  const [activeTopic, setActiveTopic] = useState<ActiveTopicInfo | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeEmote, setActiveEmote] = useState<AvatarEmote>('none');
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
        setErrorBanner('Could not load topics from Supabase.');
      } finally {
        setLoadingTopics(false);
      }
    }
    loadTopics();

    return () => {
      lofiPlayer.stop();
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  function toggleMusic() {
    if (musicPlaying) {
      lofiPlayer.stop();
      setMusicPlaying(false);
    } else {
      lofiPlayer.start();
      setMusicPlaying(true);
    }
  }

  function triggerSpeakingPulse() {
    setIsSpeaking(true);
    setTimeout(() => setIsSpeaking(false), 2600);
  }

  function triggerEmote(emote: AvatarEmote) {
    setActiveEmote(emote);
    setTimeout(() => setActiveEmote('none'), 2400);
  }

  function handleSelectCharacter(charId: AvatarCharacter) {
    setSelectedCharacter(charId);
    setSelectedColor(CHARACTER_SWATCHES[charId].defaultColor);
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
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not start session');
      }
      setSession(data.session);
      setActiveTopic(data.topic);
      setMessages(data.messages || []);
      setToolFeedback(null);
      setExamResult(null);
      triggerSpeakingPulse();
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Error starting session'
      );
    } finally {
      setStartingGame(false);
    }
  }

  async function sendTeachingText(rawText: string) {
    if (!session || !rawText.trim() || sending) return;

    const textToSend = rawText.trim();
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
        body: JSON.stringify({ message: textToSend, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error processing explanation');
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
        triggerSpeakingPulse();
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Error sending explanation'
      );
    } finally {
      setSending(false);
    }
  }

  function handleSendMessage(e?: React.FormEvent) {
    if (e) e.preventDefault();
    sendTeachingText(inputText);
  }

  async function handleUseTool(
    tool: 'lupa' | 'bombilla' | 'pala' | 'opciones'
  ) {
    if (!session || usingTool || sending || runningExam) return;
    setErrorBanner(null);
    setUsingTool(tool);

    try {
      const res = await fetch(`/api/sessions/${session.id}/tools`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not use tool');
      }
      setSession(data.session);
      setToolFeedback({
        tool,
        costCharged: data.costCharged,
        ...data.result,
      });
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Error activating tool'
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error running exam');
      }
      setSession(data.session);
      setExamResult(data.exam);
      triggerSpeakingPulse();
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Error running exam'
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

  const TopControls = (
    <div className="flex flex-wrap items-center gap-2">
      {/* Selector de Fondo */}
      <div className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1">
        <button
          type="button"
          onClick={() => setScene('space')}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
            scene === 'space'
              ? 'bg-indigo-500 text-white'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Rocket className="h-3 w-3" />
          {extra.sceneSpace}
        </button>
        <button
          type="button"
          onClick={() => setScene('cats')}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
            scene === 'cats'
              ? 'bg-pink-500 text-white'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Cat className="h-3 w-3" />
          {extra.sceneCats}
        </button>
        <button
          type="button"
          onClick={() => setScene('study')}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
            scene === 'study'
              ? 'bg-cyan-500 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Sparkles className="h-3 w-3" />
          {extra.sceneStudy}
        </button>
      </div>

      {/* Música Relajante Lo-Fi */}
      <button
        type="button"
        onClick={toggleMusic}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
          musicPlaying
            ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
            : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:bg-slate-800'
        }`}
      >
        {musicPlaying ? (
          <Music className="h-3.5 w-3.5 animate-pulse text-emerald-300" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-slate-400" />
        )}
        {musicPlaying ? extra.musicOn : extra.musicOff}
      </button>

      {/* Selector de 5 Idiomas */}
      <div className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1">
        <Globe className="ml-1.5 h-3.5 w-3.5 text-slate-400" />
        {SUPPORTED_LOCALES.map((lang) => {
          const active = locale === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => setLocale(lang.code)}
              className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                active
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
              title={lang.label}
            >
              {lang.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  // =========================================================================
  // SCREEN 1: SELECTION LOBBY
  // =========================================================================
  if (!session || !activeTopic) {
    const selectedCharName = t.characters[selectedCharacter].name;

    return (
      <div className="relative min-h-screen text-slate-100">
        <AnimatedBackdrop scene={scene} />

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-4 flex justify-end">{TopControls}</div>

          <header className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-slate-800/80 pb-6 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                {t.badge}
              </div>
              <h1 className="mt-2 bg-gradient-to-r from-amber-300 via-cyan-300 to-violet-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
                ZinSimi
              </h1>
              <p className="mt-1 max-w-xl text-sm text-slate-300 sm:text-base">
                {t.heroSubtitleBefore}
                <strong className="text-white">{t.heroSubtitleBold}</strong>
                {t.heroSubtitleAfter}
              </p>
            </div>

            <button
              type="button"
              disabled={startingGame || topics.length === 0}
              onClick={() => startSession(topics[0]?.id, 'duck', '#FFD54F')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-50"
            >
              {startingGame ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4 fill-current" />
              )}
              {t.quickDemoBtn}
            </button>
          </header>

          {errorBanner && (
            <div className="mb-6 flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-950/70 px-4 py-3 text-sm text-rose-200">
              <span>{errorBanner}</span>
              <button type="button" onClick={() => setErrorBanner(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Panel: Avatar Customization */}
            <section className="rounded-3xl border border-slate-800/90 bg-slate-900/70 p-6 backdrop-blur-md lg:col-span-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                {t.step1Title}
              </h2>

              <div className="my-4 flex flex-col items-center rounded-2xl border border-slate-800/80 bg-slate-950/75 py-4">
                <AnimeAvatar
                  character={selectedCharacter}
                  color={selectedColor}
                  emotion={previewEmotion}
                  accessory={selectedAccessory}
                  locale={locale}
                  size="md"
                />
                <div className="mt-3 flex flex-wrap justify-center gap-1.5 px-3">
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
                          ? 'bg-cyan-500 font-bold text-slate-950'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {t.emotions[emo].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3 Characters */}
              <div className="grid grid-cols-3 gap-2">
                {(['alex', 'sani', 'duck'] as AvatarCharacter[]).map((charId) => {
                  const active = selectedCharacter === charId;
                  const charCopy = t.characters[charId];
                  return (
                    <button
                      key={charId}
                      type="button"
                      onClick={() => handleSelectCharacter(charId)}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-cyan-400 bg-cyan-500/15 shadow-md shadow-cyan-500/10'
                          : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-bold text-slate-100">
                        {charCopy.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {charCopy.role}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Color Swatches */}
              <div className="mt-4">
                <div className="mb-2 text-xs font-semibold text-slate-400">
                  {t.colorLabel(selectedCharacter, selectedCharName)}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {CHARACTER_SWATCHES[selectedCharacter].colors.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.label}
                      onClick={() => setSelectedColor(swatch.hex)}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        selectedColor === swatch.hex
                          ? 'scale-110 border-cyan-400 ring-2 ring-cyan-400/40'
                          : 'border-slate-700 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Accessory Selector */}
              <div className="mt-4">
                <div className="mb-2 text-xs font-semibold text-slate-400">
                  {extra.accessoryLabel}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'none', label: extra.accNone },
                      { id: 'crown', label: extra.accCrown },
                      { id: 'headphones', label: extra.accHeadphones },
                      { id: 'bowtie', label: extra.accBowtie },
                    ] as { id: AvatarAccessory; label: string }[]
                  ).map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setSelectedAccessory(acc.id)}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition ${
                        selectedAccessory === acc.id
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {acc.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Right Panel: Topic Selection */}
            <section className="flex flex-col justify-between rounded-3xl border border-slate-800/90 bg-slate-900/70 p-6 backdrop-blur-md lg:col-span-7">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  {t.step2Title}
                </h2>

                {loadingTopics ? (
                  <div className="mt-10 flex items-center justify-center gap-2 text-slate-400">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    {t.loadingTopics}
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {topics.map((topic) => {
                      const active = selectedTopicId === topic.id;
                      const localized = t.topicsBySlug[topic.slug];
                      const displayTitle = localized?.title || topic.title;
                      const displayCategory =
                        localized?.category || topic.category;
                      const displayDesc =
                        localized?.description || topic.description;

                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => setSelectedTopicId(topic.id)}
                          className={`w-full rounded-2xl border p-4 text-left transition ${
                            active
                              ? 'border-violet-400 bg-violet-500/15 shadow-lg shadow-violet-500/10'
                              : 'border-slate-800 bg-slate-950/65 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-base font-bold text-slate-100">
                              {displayTitle}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300">
                                {displayCategory}
                              </span>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                  DIFFICULTY_BADGE[topic.difficulty] ||
                                  'border-slate-700 text-slate-300'
                                }`}
                              >
                                {t.difficulty[topic.difficulty] ||
                                  topic.difficulty}
                              </span>
                            </div>
                          </div>
                          <p className="mt-1.5 text-sm text-slate-400">
                            {displayDesc}
                          </p>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {topic.concepts?.map((c) => (
                              <span
                                key={c.key}
                                className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-400"
                              >
                                #{localized?.concepts[c.key] || c.label}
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
                  {t.sparksStartBefore}
                  <strong className="text-amber-300">{t.sparksStartBold}</strong>
                  {t.sparksStartMiddle}
                  <strong className="text-slate-200">{t.sparksToolsBold}</strong>.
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
                      {t.wakingApprentice}
                    </>
                  ) : (
                    <>
                      <GraduationCap className="h-4 w-4" />
                      {t.startTeachingBtn(selectedCharName)}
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
  // SCREEN 2: ACTIVE GAME ARENA
  // =========================================================================
  const displayedEmotion: AvatarEmotion = runningExam
    ? 'miedoso'
    : sending
    ? 'pensativo'
    : session.emotion;

  const avatarName = t.characters[session.avatar_character].name;
  const localizedActiveTopic = t.topicsBySlug[activeTopic.slug];
  const activeTopicTitle = localizedActiveTopic?.title || activeTopic.title;
  const activeTopicCategory =
    localizedActiveTopic?.category || activeTopic.category;

  return (
    <div className="relative min-h-screen text-slate-100">
      <AnimatedBackdrop scene={scene} />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-3 py-4 sm:px-6">
        {/* Top Bar */}
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/80 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="bg-gradient-to-r from-amber-300 to-cyan-300 bg-clip-text text-xl font-extrabold text-transparent">
              ZinSimi
            </span>
            <span className="hidden h-4 w-px bg-slate-700 sm:inline-block" />
            <div>
              <div className="text-sm font-bold text-slate-100">
                {activeTopicTitle}
              </div>
              <div className="text-[11px] text-slate-400">
                {t.arena.teachingTo}{' '}
                <strong className="text-cyan-300">{avatarName}</strong> ·{' '}
                {activeTopicCategory}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TopControls}
            <div className="flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
              <Zap className="h-3.5 w-3.5 fill-current" />
              {session.sparks} {t.arena.sparks}
            </div>
            <div className="flex items-center gap-1 rounded-full border border-pink-400/40 bg-pink-500/15 px-3 py-1 text-xs font-bold text-pink-300">
              <Flame className="h-3.5 w-3.5" />
              {t.arena.streak} {session.streak}
            </div>
            <button
              type="button"
              onClick={handleResetToLobby}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.arena.changeTopic}
            </button>
          </div>
        </header>

        {errorBanner && (
          <div className="mb-3 flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-950/75 px-4 py-2.5 text-xs text-rose-200">
            <span>{errorBanner}</span>
            <button type="button" onClick={() => setErrorBanner(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid flex-1 gap-4 lg:grid-cols-12">
          {/* LEFT COLUMN: Avatar Stage + Emotes + Meters + 4 Powers */}
          <aside className="flex flex-col gap-3 rounded-3xl border border-slate-800/90 bg-slate-900/70 p-4 backdrop-blur-md lg:col-span-5">
            <div className="flex flex-col items-center rounded-2xl border border-slate-800/80 bg-gradient-to-b from-slate-900/80 to-slate-950/90 px-4 py-4">
              <AnimeAvatar
                character={session.avatar_character}
                color={session.avatar_color}
                emotion={displayedEmotion}
                accessory={selectedAccessory}
                activeEmote={activeEmote}
                locale={locale}
                isThinking={sending || runningExam}
                isSpeaking={isSpeaking}
                size="md"
              />
              <p className="mt-1.5 text-center text-xs text-slate-400">
                {runningExam
                  ? t.arena.examStatus(avatarName)
                  : sending
                  ? t.arena.thinkingStatus(avatarName)
                  : t.emotions[displayedEmotion].tagline}
              </p>

              {/* Botones de Emotes / Señas en vivo */}
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {(
                  [
                    { id: 'wave', label: extra.emoteWave },
                    { id: 'cheer', label: extra.emoteCheer },
                    { id: 'ponder', label: extra.emotePonder },
                    { id: 'flex', label: extra.emoteFlex },
                  ] as { id: AvatarEmote; label: string }[]
                ).map((em) => (
                  <button
                    key={em.id}
                    type="button"
                    onClick={() => triggerEmote(em.id)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      activeEmote === em.id
                        ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                        : 'border-slate-700/80 bg-slate-900/90 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {em.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Intelligence & Confusion Bars */}
            <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-emerald-300">
                    <Brain className="h-3.5 w-3.5" />
                    {t.arena.intelligenceLevel}
                  </span>
                  <span className="font-mono text-slate-200">
                    {session.intelligence_score}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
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
                    {t.arena.confusionLevel}
                  </span>
                  <span className="font-mono text-slate-200">
                    {session.confusion_score}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-orange-400 to-rose-500"
                    initial={false}
                    animate={{ width: `${session.confusion_score}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  />
                </div>
              </div>
            </div>

            {/* Topic Simulator */}
            <TopicVisualizer
              slug={activeTopic.slug}
              intelligence={session.intelligence_score}
              confusion={session.confusion_score}
              locale={locale}
            />

            {/* 4 Powers Toolbelt (Lupa 10, Bombilla 15, 3 Opciones 15, Pala 20) */}
            <div className="mt-auto space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.arena.toolsHeader}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  type="button"
                  disabled={!!usingTool || sending || runningExam}
                  onClick={() => handleUseTool('lupa')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-sky-500/30 bg-sky-950/50 p-2 text-center transition hover:bg-sky-900/60 disabled:opacity-50"
                >
                  {usingTool === 'lupa' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-sky-300" />
                  ) : (
                    <Search className="h-4 w-4 text-sky-300" />
                  )}
                  <span className="text-[11px] font-bold text-slate-100">
                    {t.arena.lupaName}
                  </span>
                  <span className="text-[10px] text-amber-300">
                    {t.arena.lupaCost}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!!usingTool || sending || runningExam}
                  onClick={() => handleUseTool('bombilla')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-950/50 p-2 text-center transition hover:bg-amber-900/60 disabled:opacity-50"
                >
                  {usingTool === 'bombilla' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                  ) : (
                    <Lightbulb className="h-4 w-4 text-amber-300" />
                  )}
                  <span className="text-[11px] font-bold text-slate-100">
                    {t.arena.bombillaName}
                  </span>
                  <span className="text-[10px] text-amber-300">
                    {t.arena.bombillaCost}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!!usingTool || sending || runningExam}
                  onClick={() => handleUseTool('opciones')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-emerald-500/35 bg-emerald-950/50 p-2 text-center transition hover:bg-emerald-900/60 disabled:opacity-50"
                >
                  {usingTool === 'opciones' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-300" />
                  ) : (
                    <ListChecks className="h-4 w-4 text-emerald-300" />
                  )}
                  <span className="text-[11px] font-bold text-slate-100">
                    {extra.optionsName}
                  </span>
                  <span className="text-[10px] text-amber-300">
                    {extra.optionsCost}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!!usingTool || sending || runningExam}
                  onClick={() => handleUseTool('pala')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-950/50 p-2 text-center transition hover:bg-rose-900/60 disabled:opacity-50"
                >
                  {usingTool === 'pala' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-rose-300" />
                  ) : (
                    <Shovel className="h-4 w-4 text-rose-300" />
                  )}
                  <span className="text-[11px] font-bold text-slate-100">
                    {t.arena.palaName}
                  </span>
                  <span className="text-[10px] text-amber-300">
                    {t.arena.palaCost}
                  </span>
                </button>
              </div>

              <button
                type="button"
                disabled={runningExam || sending}
                onClick={handleRunExam}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-violet-500/20 transition hover:brightness-110 disabled:opacity-50"
              >
                {runningExam ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t.arena.takingExamBtn}
                  </>
                ) : (
                  <>
                    <Bell className="h-4 w-4" />
                    {t.arena.ringBellBtn(avatarName)}
                  </>
                )}
              </button>
            </div>
          </aside>

          {/* RIGHT COLUMN: Tool Feedback + Teaching Chat */}
          <main className="flex h-[78vh] flex-col rounded-3xl border border-slate-800/90 bg-slate-900/70 backdrop-blur-md lg:col-span-7 lg:h-[82vh]">
            <AnimatePresence>
              {toolFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="m-4 mb-0 rounded-2xl border border-cyan-500/40 bg-slate-950/95 p-4 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wide text-cyan-300">
                        {toolFeedback.title}
                        {toolFeedback.costCharged === 0
                          ? ` · ${t.arena.freeBadge}`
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

                  {/* 3 Teaching Alternatives Cards */}
                  {toolFeedback.options && toolFeedback.options.length > 0 && (
                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      {toolFeedback.options.map((opt) => (
                        <div
                          key={opt.id}
                          className="flex flex-col justify-between rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-3 text-xs"
                        >
                          <div>
                            <span className="inline-block rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              {opt.tag}
                            </span>
                            <p className="mt-1.5 leading-relaxed text-slate-200">
                              {opt.text}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setToolFeedback(null);
                              sendTeachingText(opt.text);
                            }}
                            className="mt-2.5 w-full rounded-lg bg-emerald-400 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 transition hover:bg-emerald-300"
                          >
                            {extra.useOptionBtn}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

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

                  {toolFeedback.errors && toolFeedback.errors.length > 0 && (
                    <ul className="mt-2.5 space-y-2">
                      {toolFeedback.errors.map((err) => (
                        <li
                          key={err.concept_key}
                          className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs"
                        >
                          <div className="font-bold text-rose-300">
                            {t.arena.errorFoundIn(err.concept_key)}
                          </div>
                          <div className="mt-1 text-slate-300">
                            <strong>{t.arena.believedLabel(avatarName)}</strong>{' '}
                            &ldquo;{err.belief_text}&rdquo;
                          </div>
                          <div className="mt-1 text-amber-200">
                            <strong>{t.arena.diagnosisLabel}</strong>{' '}
                            {err.misconception_note}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chat History */}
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
                              {t.emotions[msg.emotion_after]?.label}
                            </span>
                          )}
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>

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
                            {msg.delta.intelligence}% {t.arena.intelligenceDelta}
                          </span>
                        )}
                        {msg.delta.confusion > 0 && (
                          <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-rose-300">
                            +{msg.delta.confusion}% {t.arena.confusionDelta}
                          </span>
                        )}
                        {msg.delta.sparks > 0 && (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-300">
                            +{msg.delta.sparks} ⚡ {t.arena.sparksDelta}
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
                  {t.arena.takingNotes(avatarName)}
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Box */}
            <form
              onSubmit={handleSendMessage}
              className="border-t border-slate-800 bg-slate-950/70 p-3 sm:p-4"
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
                  placeholder={t.arena.inputPlaceholder(
                    activeTopicTitle,
                    avatarName
                  )}
                  className="flex-1 resize-none rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || sending || runningExam}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-4 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">{t.arena.teachBtn}</span>
                </button>
              </div>
              <div className="mt-1.5 text-[11px] text-slate-500">
                {t.arena.overwhelmTip(avatarName)}
              </div>
            </form>
          </main>
        </div>
      </div>

      {/* EXAM MODAL */}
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
                    accessory={selectedAccessory}
                    locale={locale}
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
                        ? t.arena.examPassedBadge
                        : t.arena.examFailedBadge}
                    </span>
                    <h3 className="mt-1 text-2xl font-extrabold text-slate-100">
                      {t.arena.examScoreTitle(
                        examResult.score,
                        examResult.total_questions
                      )}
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
                        {t.arena.answeredLabel(avatarName)}
                      </strong>{' '}
                      &ldquo;{item.avatar_answer}&rdquo;
                    </div>
                    <p className="mt-2 text-xs text-slate-300">
                      <strong className="text-amber-300">
                        {t.arena.tutorFeedbackLabel}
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
                  {t.arena.keepTeachingBtn}
                </button>
                <button
                  type="button"
                  onClick={handleResetToLobby}
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:brightness-110"
                >
                  {t.arena.chooseAnotherTopicBtn}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}