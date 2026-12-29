'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TRANSLATIONS } from '@/lib/i18n';
import type { AvatarCharacter, AvatarEmotion, Locale } from '@/lib/types';

export type AvatarAccessory = 'none' | 'crown' | 'headphones' | 'bowtie';
export type SceneTheme = 'space' | 'cats' | 'study';

interface AnimeAvatarProps {
  character: AvatarCharacter;
  color: string;
  emotion: AvatarEmotion;
  locale?: Locale;
  accessory?: AvatarAccessory;
  scene?: SceneTheme;
  thoughtText?: string | null;
  speechBubble?: string | null;
  isThinking?: boolean;
  isSpeaking?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const EMOTION_STYLE: Record<
  AvatarEmotion,
  { badgeClass: string; glowClass: string; ringColor: string }
> = {
  aburrido: {
    badgeClass: 'bg-slate-800/90 text-slate-200 border-slate-500/40',
    glowClass: 'from-slate-500/20 via-slate-800/10 to-transparent',
    ringColor: '#64748b',
  },
  miedoso: {
    badgeClass: 'bg-indigo-950/90 text-indigo-200 border-indigo-400/40',
    glowClass: 'from-indigo-500/30 via-slate-900/10 to-transparent',
    ringColor: '#818cf8',
  },
  abrumado: {
    badgeClass: 'bg-orange-950/90 text-orange-200 border-orange-400/50',
    glowClass: 'from-orange-500/30 via-red-900/15 to-transparent',
    ringColor: '#fb923c',
  },
  confundido: {
    badgeClass: 'bg-rose-950/90 text-rose-200 border-rose-400/50',
    glowClass: 'from-rose-500/35 via-purple-900/15 to-transparent',
    ringColor: '#fb7185',
  },
  pensativo: {
    badgeClass: 'bg-sky-950/90 text-sky-200 border-sky-400/50',
    glowClass: 'from-sky-500/30 via-blue-900/15 to-transparent',
    ringColor: '#38bdf8',
  },
  aprendiendo: {
    badgeClass: 'bg-emerald-950/90 text-emerald-200 border-emerald-400/50',
    glowClass: 'from-emerald-500/30 via-teal-900/15 to-transparent',
    ringColor: '#34d399',
  },
  kawaii: {
    badgeClass: 'bg-pink-950/90 text-pink-200 border-pink-400/50',
    glowClass: 'from-pink-500/35 via-fuchsia-900/15 to-transparent',
    ringColor: '#f472b6',
  },
  erudito: {
    badgeClass: 'bg-violet-950/90 text-violet-200 border-violet-400/50',
    glowClass: 'from-violet-500/35 via-indigo-900/15 to-transparent',
    ringColor: '#a78bfa',
  },
  inteligente_pro: {
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/70',
    glowClass: 'from-amber-400/40 via-cyan-500/25 to-transparent',
    ringColor: '#fbbf24',
  },
};

const SIZE_MAP = {
  sm: 'w-28 h-28',
  md: 'w-44 h-44',
  lg: 'w-52 h-52 sm:w-60 sm:h-60',
};

function getHeadMotion(emotion: AvatarEmotion, isSpeaking?: boolean) {
  if (isSpeaking) {
    return {
      animate: { y: [0, -4, 0, -2, 0], rotate: [-1.2, 1.5, -1.2, 0] },
      transition: { duration: 0.65, repeat: Infinity, ease: 'easeInOut' as const },
    };
  }
  switch (emotion) {
    case 'miedoso':
      return {
        animate: { x: [-2.5, 2.5, -2.5, 2.5, 0], y: [0, 1.5, 0] },
        transition: { duration: 0.38, repeat: Infinity, ease: 'easeInOut' as const },
      };
    case 'confundido':
      return {
        animate: { rotate: [-5, 5, -5], y: [0, -3, 0] },
        transition: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' as const },
      };
    case 'abrumado':
      return {
        animate: { scale: [1, 1.02, 0.985, 1], rotate: [-2, 2, -2] },
        transition: { duration: 0.85, repeat: Infinity, ease: 'easeInOut' as const },
      };
    case 'kawaii':
      return {
        animate: { y: [0, -8, 0], rotate: [-2.5, 2.5, -2.5] },
        transition: { duration: 1.25, repeat: Infinity, ease: 'easeInOut' as const },
      };
    case 'inteligente_pro':
      return {
        animate: { y: [0, -6, 0], rotate: [0, 1.2, 0, -1.2, 0] },
        transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const },
      };
    case 'aburrido':
      return {
        animate: { y: [0, 3.5, 0], rotate: [0, -2, 0] },
        transition: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' as const },
      };
    default:
      return {
        animate: { y: [0, -4.5, 0], rotate: [-1.2, 1.2, -1.2] },
        transition: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' as const },
      };
  }
}

export function StageSceneLayer({ scene }: { scene: SceneTheme }) {
  if (scene === 'space') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_top,#1e1b4b_0%,#090d16_70%,#040711_100%)]">
        <div className="absolute -top-10 left-1/4 h-44 w-44 rounded-full bg-indigo-500/25 blur-2xl" />
        <div className="absolute bottom-0 right-1/4 h-40 w-40 rounded-full bg-fuchsia-500/20 blur-2xl" />
        {[
          { top: '12%', left: '14%', s: 3, d: 2.1 },
          { top: '20%', left: '82%', s: 3.5, d: 2.8 },
          { top: '38%', left: '10%', s: 2.5, d: 2.4 },
          { top: '52%', left: '88%', s: 3, d: 1.9 },
          { top: '76%', left: '18%', s: 3, d: 2.7 },
          { top: '80%', left: '78%', s: 2.5, d: 3.1 },
        ].map((st, idx) => (
          <motion.span
            key={idx}
            className="absolute rounded-full bg-white"
            style={{ top: st.top, left: st.left, width: st.s, height: st.s }}
            animate={{ opacity: [0.25, 1, 0.25], scale: [0.8, 1.35, 0.8] }}
            transition={{ duration: st.d, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
        {/* Planeta con anillo */}
        <motion.svg
          width="54"
          height="54"
          viewBox="0 0 90 90"
          className="absolute right-4 top-4 opacity-55"
          animate={{ y: [0, -6, 0], rotate: [-4, 4, -4] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="45" cy="45" r="22" fill="#38bdf8" />
          <ellipse
            cx="45"
            cy="45"
            rx="38"
            ry="9"
            fill="none"
            stroke="#fde047"
            strokeWidth="3.5"
            transform="rotate(-18 45 45)"
          />
        </motion.svg>
        {/* Luna creciente */}
        <svg
          width="34"
          height="34"
          viewBox="0 0 40 40"
          className="absolute left-4 top-5 opacity-45"
        >
          <path
            d="M24 6 A14 14 0 1 0 34 26 A11 11 0 1 1 24 6 Z"
            fill="#fde047"
          />
        </svg>
      </div>
    );
  }

  if (scene === 'cats') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_top,#4a1042_0%,#1c0b2e_65%,#0c0918_100%)]">
        <div className="absolute -top-8 left-6 h-44 w-44 rounded-full bg-pink-500/25 blur-2xl" />
        <div className="absolute bottom-0 right-6 h-44 w-44 rounded-full bg-amber-400/20 blur-2xl" />
        {/* Gatitos kawaii flotando dentro del cuadro */}
        {[
          { left: '6%', top: '12%', rot: -8, delay: 0, fill: '#f9a8d4' },
          { left: '78%', top: '14%', rot: 8, delay: 0.9, fill: '#fde68a' },
          { left: '8%', top: '68%', rot: 6, delay: 1.5, fill: '#c4b5fd' },
          { left: '76%', top: '66%', rot: -6, delay: 0.4, fill: '#fbcfe8' },
        ].map((cat, idx) => (
          <motion.svg
            key={idx}
            width="46"
            height="46"
            viewBox="0 0 60 60"
            style={{ left: cat.left, top: cat.top }}
            animate={{ y: [0, -8, 0], rotate: [cat.rot - 4, cat.rot + 4, cat.rot - 4] }}
            transition={{
              duration: 3.6,
              delay: cat.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute opacity-55"
          >
            <polygon points="12,26 16,8 28,20" fill={cat.fill} />
            <polygon points="48,26 44,8 32,20" fill={cat.fill} />
            <circle cx="30" cy="34" r="18" fill={cat.fill} />
            <circle cx="24" cy="32" r="2.3" fill="#1e1b4b" />
            <circle cx="36" cy="32" r="2.3" fill="#1e1b4b" />
            <polygon points="28,36 32,36 30,39" fill="#fb7185" />
            <path
              d="M25 41 Q30 45 35 41"
              fill="none"
              stroke="#1e1b4b"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </motion.svg>
        ))}
        {/* Huellitas */}
        <span className="absolute left-1/2 top-4 -translate-x-1/2 text-xs text-pink-300/45">
          🐾 ✦ 🐾
        </span>
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_top,#0f2942_0%,#091326_65%,#050914_100%)]">
      <div className="absolute -top-10 left-1/3 h-44 w-44 rounded-full bg-cyan-500/20 blur-2xl" />
      <div className="absolute bottom-0 right-1/4 h-40 w-40 rounded-full bg-emerald-500/15 blur-2xl" />
    </div>
  );
}

export default function AnimeAvatar({
  character,
  color,
  emotion,
  locale = 'en',
  accessory = 'none',
  thoughtText = null,
  speechBubble = null,
  isThinking = false,
  isSpeaking = false,
  size = 'lg',
}: AnimeAvatarProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout>;
    const scheduleBlink = () => {
      const delay = 2500 + Math.random() * 2300;
      blinkTimeout = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 140);
        scheduleBlink();
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(blinkTimeout);
  }, []);

  const styleMeta = EMOTION_STYLE[emotion];
  const label = TRANSLATIONS[locale].emotions[emotion].label;
  const headMotion = getHeadMotion(emotion, isSpeaking);
  const showGlasses = emotion === 'erudito' || emotion === 'inteligente_pro';
  const isPro = emotion === 'inteligente_pro';
  const isDuck = character === 'duck';

  const eyeY = isDuck ? 102 : 108;
  const leftEyeX = isDuck ? 78 : 77;
  const rightEyeX = isDuck ? 122 : 123;
  const browY = eyeY - 17;

  const canBlink =
    emotion !== 'kawaii' && emotion !== 'abrumado' && emotion !== 'confundido';
  const eyesClosed = canBlink && isBlinking;

  const leftWingAnim =
    isSpeaking || emotion === 'kawaii'
      ? { rotate: [12, 46, 12], transition: { duration: 0.45, repeat: Infinity } }
      : {
          rotate: [0, 8, 0],
          transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' as const },
        };

  const rightWingAnim =
    isSpeaking || emotion === 'kawaii'
      ? { rotate: [-12, -46, -12], transition: { duration: 0.45, repeat: Infinity } }
      : {
          rotate: [0, -8, 0],
          transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' as const },
        };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* NUBE DE PENSAMIENTO / ACCIÓN ARRIBA DEL PERSONAJE */}
      <AnimatePresence mode="wait">
        {thoughtText && (
          <motion.div
            key={thoughtText}
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            className="relative z-10 mb-2 max-w-[270px] rounded-2xl border border-cyan-400/35 bg-slate-900/90 px-3.5 py-2 text-center text-xs italic text-cyan-100 shadow-lg backdrop-blur-md"
          >
            <span>💭 {thoughtText}</span>
            <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b border-r border-cyan-400/35 bg-slate-900/90" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* GLOBO DE VOZ EN EL LOBBY ("¡Elígeme a mí!" / "¡Cuac!") */}
      <AnimatePresence mode="wait">
        {speechBubble && (
          <motion.div
            key={speechBubble}
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            className="relative z-10 mb-2 max-w-[280px] rounded-2xl border border-amber-400/50 bg-slate-900/95 px-3.5 py-2 text-center text-xs font-semibold text-amber-100 shadow-lg"
          >
            <span>{speechBubble}</span>
            <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b border-r border-amber-400/50 bg-slate-900/95" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Aura volumétrica */}
      <motion.div
        animate={{
          scale: isPro || isSpeaking ? [1, 1.12, 1] : [1, 1.04, 1],
          opacity: isPro ? [0.65, 0.95, 0.65] : [0.45, 0.72, 0.45],
        }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className={`pointer-events-none absolute inset-4 rounded-full bg-radial ${styleMeta.glowClass} blur-2xl`}
      />

      {/* Partículas flotantes */}
      {(isPro || emotion === 'kawaii' || emotion === 'aprendiendo') && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[0, 1, 2].map((idx) => (
            <motion.span
              key={idx}
              className="absolute text-sm text-amber-300"
              style={{ left: `${18 + idx * 32}%`, bottom: '20%' }}
              animate={{
                y: [0, -48, -76],
                opacity: [0, 1, 0],
                scale: [0.6, 1.15, 0.7],
              }}
              transition={{
                duration: 2.1,
                delay: idx * 0.55,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            >
              {isPro ? '✦' : emotion === 'kawaii' ? '♥' : '✧'}
            </motion.span>
          ))}
        </div>
      )}

      <div className={`relative z-10 ${SIZE_MAP[size]}`}>
        <svg
          viewBox="0 0 200 200"
          className="h-full w-full drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
          aria-label={`Avatar ${character} - ${label}`}
        >
          <defs>
            <radialGradient id="bodyShade" cx="42%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
              <stop offset="65%" stopColor={color} stopOpacity="0" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.26" />
            </radialGradient>

            <linearGradient id="proAura" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>

            <linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="45%" stopColor="#7dd3fc" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.1" />
            </linearGradient>

            <linearGradient id="irisAlex" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0c4a6e" />
              <stop offset="55%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#7dd3fc" />
            </linearGradient>
            <linearGradient id="irisSani" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b0764" />
              <stop offset="55%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#f0abfc" />
            </linearGradient>
            <linearGradient id="irisDuck" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#090d16" />
              <stop offset="65%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>

            <linearGradient id="hairAlex" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="hairSani" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6b21a8" />
              <stop offset="55%" stopColor="#4c1d95" />
              <stop offset="100%" stopColor="#2e1065" />
            </linearGradient>
          </defs>

          {(isPro || isThinking) && (
            <motion.circle
              cx="100"
              cy="104"
              r="88"
              fill="none"
              stroke={isPro ? 'url(#proAura)' : styleMeta.ringColor}
              strokeWidth={isPro ? '3.5' : '2.2'}
              strokeDasharray={isPro ? '14 8' : '6 10'}
              animate={{ rotate: 360 }}
              transition={{
                duration: isThinking ? 4 : 9,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ transformOrigin: '100px 104px' }}
            />
          )}

          {/* CAPA 1: TORSO + ALAS ARTICULADAS */}
          <motion.g
            animate={{ scaleY: [1, 1.025, 1], y: [0, -1.2, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 190px' }}
          >
            {character === 'duck' && (
              <g>
                <motion.path
                  d="M62 143 C44 146 39 162 47 171 C54 177 63 168 65 156 Z"
                  fill={color}
                  stroke="#1e293b"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                  animate={leftWingAnim}
                  style={{ transformOrigin: '62px 145px' }}
                />
                <motion.path
                  d="M138 143 C156 146 161 162 153 171 C146 177 137 168 135 156 Z"
                  fill={color}
                  stroke="#1e293b"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                  animate={rightWingAnim}
                  style={{ transformOrigin: '138px 145px' }}
                />
                <ellipse cx="100" cy="158" rx="45" ry="31" fill={color} stroke="#1e293b" strokeWidth="3.2" />
                <ellipse cx="100" cy="158" rx="45" ry="31" fill="url(#bodyShade)" />
                <ellipse cx="100" cy="164" rx="26" ry="18" fill="#ffffff" opacity="0.22" />

                {(showGlasses || accessory === 'bowtie') && (
                  <g>
                    <polygon points="100,151 84,143 84,159" fill="#6366f1" stroke="#1e293b" strokeWidth="2.4" />
                    <polygon points="100,151 116,143 116,159" fill="#6366f1" stroke="#1e293b" strokeWidth="2.4" />
                    <circle cx="100" cy="151" r="4.5" fill="#fbbf24" stroke="#1e293b" strokeWidth="2" />
                  </g>
                )}
              </g>
            )}

            {character === 'alex' && (
              <g>
                <path
                  d="M48 192 Q54 148 100 146 Q146 148 152 192 Z"
                  fill={showGlasses ? '#312e81' : '#1d4ed8'}
                  stroke="#0f172a"
                  strokeWidth="3.2"
                />
                <path d="M84 147 L100 166 L116 147" fill="#f1f5f9" stroke="#0f172a" strokeWidth="2.8" />
                <rect x="90" y="135" width="20" height="18" rx="6" fill={color} stroke="#0f172a" strokeWidth="3" />
                <rect x="90" y="135" width="20" height="18" rx="6" fill="url(#bodyShade)" />
                {accessory === 'bowtie' && (
                  <g>
                    <polygon points="100,158 86,151 86,165" fill="#ef4444" stroke="#0f172a" strokeWidth="2" />
                    <polygon points="100,158 114,151 114,165" fill="#ef4444" stroke="#0f172a" strokeWidth="2" />
                  </g>
                )}
              </g>
            )}

            {character === 'sani' && (
              <g>
                <motion.path
                  d="M44 106 Q42 40 100 38 Q158 40 156 106 L165 180 Q138 187 128 164 L72 164 Q62 187 35 180 Z"
                  fill="url(#hairSani)"
                  stroke="#0f172a"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                  animate={{ skewX: [-0.8, 0.8, -0.8] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '100px 60px' }}
                />
                <path
                  d="M50 192 Q58 148 100 146 Q142 148 150 192 Z"
                  fill={showGlasses ? '#6d28d9' : '#db2777'}
                  stroke="#0f172a"
                  strokeWidth="3.2"
                />
                <path d="M84 147 L100 164 L116 147" fill="#ffffff" stroke="#0f172a" strokeWidth="2.8" />
                <rect x="91" y="135" width="18" height="16" rx="6" fill={color} stroke="#0f172a" strokeWidth="3" />
                <rect x="91" y="135" width="18" height="16" rx="6" fill="url(#bodyShade)" />
                {accessory === 'bowtie' && (
                  <g>
                    <polygon points="100,158 86,151 86,165" fill="#f43f5e" stroke="#0f172a" strokeWidth="2" />
                    <polygon points="100,158 114,151 114,165" fill="#f43f5e" stroke="#0f172a" strokeWidth="2" />
                  </g>
                )}
              </g>
            )}
          </motion.g>

          {/* CAPA 2: CABEZA, ROSTRO Y ACCESORIOS */}
          <motion.g
            animate={headMotion.animate}
            transition={headMotion.transition}
            style={{ transformOrigin: '100px 136px' }}
          >
            {character === 'duck' && (
              <g>
                <circle cx="100" cy="100" r="49" fill={color} stroke="#1e293b" strokeWidth="3.2" />
                <circle cx="100" cy="100" r="49" fill="url(#bodyShade)" />
                <motion.path
                  d="M95 52 Q86 30 103 41 Q113 24 114 47 Q124 37 119 54"
                  fill={color}
                  stroke="#1e293b"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                  animate={{ rotate: [-3, 3, -3] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '106px 52px' }}
                />
                {emotion === 'aburrido' || emotion === 'miedoso' ? (
                  <ellipse cx="100" cy="122" rx="14" ry="8" fill="#fb923c" stroke="#1e293b" strokeWidth="2.8" />
                ) : emotion === 'confundido' || emotion === 'abrumado' ? (
                  <path d="M86 122 Q94 113 100 122 Q106 130 114 120 Q108 134 92 132 Z" fill="#fb923c" stroke="#1e293b" strokeWidth="2.8" />
                ) : (
                  <g>
                    <path d="M84 118 Q100 110 116 118 Q112 132 100 132 Q88 132 84 118 Z" fill="#fb923c" stroke="#1e293b" strokeWidth="2.8" />
                    <path d="M89 121 Q100 127 111 121" fill="none" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" />
                  </g>
                )}
              </g>
            )}

            {character === 'alex' && (
              <g>
                <path d="M46 105 Q46 42 100 40 Q154 42 154 105 L146 122 L54 122 Z" fill="url(#hairAlex)" stroke="#0f172a" strokeWidth="3.2" />
                <circle cx="54" cy="108" r="8" fill={color} stroke="#0f172a" strokeWidth="2.8" />
                <circle cx="146" cy="108" r="8" fill={color} stroke="#0f172a" strokeWidth="2.8" />
                <path
                  d="M58 92 Q58 58 100 58 Q142 58 142 92 Q142 138 100 144 Q58 138 58 92 Z"
                  fill={color}
                  stroke="#0f172a"
                  strokeWidth="3.2"
                />
                <path
                  d="M58 92 Q58 58 100 58 Q142 58 142 92 Q142 138 100 144 Q58 138 58 92 Z"
                  fill="url(#bodyShade)"
                />
                <path
                  d="M50 96 Q54 48 100 44 Q146 48 150 96 L138 78 L128 94 L116 74 L100 92 L85 74 L74 93 L63 78 Z"
                  fill="url(#hairAlex)"
                  stroke="#0f172a"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path d="M72 62 Q100 55 128 62" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
              </g>
            )}

            {character === 'sani' && (
              <g>
                <circle cx="56" cy="108" r="7.5" fill={color} stroke="#0f172a" strokeWidth="2.8" />
                <circle cx="144" cy="108" r="7.5" fill={color} stroke="#0f172a" strokeWidth="2.8" />
                <path
                  d="M59 92 Q59 58 100 58 Q141 58 141 92 Q140 138 100 144 Q60 138 59 92 Z"
                  fill={color}
                  stroke="#0f172a"
                  strokeWidth="3.2"
                />
                <path
                  d="M59 92 Q59 58 100 58 Q141 58 141 92 Q140 138 100 144 Q60 138 59 92 Z"
                  fill="url(#bodyShade)"
                />
                <path
                  d="M54 96 Q56 48 100 44 Q144 48 146 96 L136 82 L120 90 L108 75 L96 90 L82 76 L68 90 Z"
                  fill="url(#hairSani)"
                  stroke="#0f172a"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path d="M74 61 Q100 54 126 61" fill="none" stroke="#e9d5ff" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
                <polygon
                  points="132,66 135,73 142,73 136,77 138,84 132,80 126,84 128,77 122,73 129,73"
                  fill="#fde047"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
              </g>
            )}

            {/* Accesorios en cabeza */}
            {accessory === 'crown' && (
              <g transform="translate(76, 20)">
                <polygon
                  points="4,28 0,6 14,18 24,2 34,18 48,6 44,28"
                  fill="#fbbf24"
                  stroke="#0f172a"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <circle cx="24" cy="21" r="3" fill="#f43f5e" />
              </g>
            )}
            {accessory === 'headphones' && (
              <g>
                <path d="M47 98 Q47 38 100 38 Q153 38 153 98" fill="none" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
                <rect x="38" y="88" width="13" height="28" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                <rect x="149" y="88" width="13" height="28" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
              </g>
            )}

            {/* Cejas */}
            <g stroke="#0f172a" strokeWidth="2.6" fill="none" strokeLinecap="round">
              {emotion === 'miedoso' || emotion === 'abrumado' ? (
                <>
                  <path d={`M${leftEyeX - 9} ${browY + 2} Q${leftEyeX} ${browY - 4} ${leftEyeX + 8} ${browY - 3}`} />
                  <path d={`M${rightEyeX - 8} ${browY - 3} Q${rightEyeX} ${browY - 4} ${rightEyeX + 9} ${browY + 2}`} />
                </>
              ) : emotion === 'confundido' || emotion === 'pensativo' ? (
                <>
                  <path d={`M${leftEyeX - 9} ${browY - 4} Q${leftEyeX} ${browY - 7} ${leftEyeX + 8} ${browY - 3}`} />
                  <path d={`M${rightEyeX - 8} ${browY + 1} Q${rightEyeX} ${browY - 1} ${rightEyeX + 9} ${browY + 1}`} />
                </>
              ) : emotion === 'aburrido' ? (
                <>
                  <line x1={leftEyeX - 9} y1={browY + 2} x2={leftEyeX + 8} y2={browY + 2} />
                  <line x1={rightEyeX - 8} y1={browY + 2} x2={rightEyeX + 9} y2={browY + 2} />
                </>
              ) : (
                <>
                  <path d={`M${leftEyeX - 9} ${browY} Q${leftEyeX} ${browY - 5} ${leftEyeX + 8} ${browY - 1}`} />
                  <path d={`M${rightEyeX - 8} ${browY - 1} Q${rightEyeX} ${browY - 5} ${rightEyeX + 9} ${browY}`} />
                </>
              )}
            </g>

            {/* Ojos */}
            {eyesClosed ? (
              <g stroke="#0f172a" strokeWidth="3.2" fill="none" strokeLinecap="round">
                <path d={`M${leftEyeX - 10} ${eyeY + 1} Q${leftEyeX} ${eyeY + 6} ${leftEyeX + 10} ${eyeY + 1}`} />
                <path d={`M${rightEyeX - 10} ${eyeY + 1} Q${rightEyeX} ${eyeY + 6} ${rightEyeX + 10} ${eyeY + 1}`} />
              </g>
            ) : emotion === 'confundido' ? (
              <g stroke="#0f172a" strokeWidth="2.8" fill="none" strokeLinecap="round">
                <path d={`M${leftEyeX} ${eyeY} m-9,0 a9,9 0 1,0 18,0 a7,7 0 1,0 -14,0 a4,4 0 1,0 8,0`} />
                <path d={`M${rightEyeX} ${eyeY} m-9,0 a9,9 0 1,0 18,0 a7,7 0 1,0 -14,0 a4,4 0 1,0 8,0`} />
              </g>
            ) : emotion === 'kawaii' ? (
              <g stroke="#0f172a" strokeWidth="3.8" fill="none" strokeLinecap="round">
                <path d={`M${leftEyeX - 10} ${eyeY + 3} Q${leftEyeX} ${eyeY - 10} ${leftEyeX + 10} ${eyeY + 3}`} />
                <path d={`M${rightEyeX - 10} ${eyeY + 3} Q${rightEyeX} ${eyeY - 10} ${rightEyeX + 10} ${eyeY + 3}`} />
              </g>
            ) : emotion === 'aburrido' ? (
              <g>
                <ellipse cx={leftEyeX} cy={eyeY + 2} rx="8.5" ry="6" fill="#0f172a" />
                <ellipse cx={rightEyeX} cy={eyeY + 2} rx="8.5" ry="6" fill="#0f172a" />
                <line x1={leftEyeX - 11} y1={eyeY - 2} x2={leftEyeX + 11} y2={eyeY - 2} stroke="#0f172a" strokeWidth="3.8" strokeLinecap="round" />
                <line x1={rightEyeX - 11} y1={eyeY - 2} x2={rightEyeX + 11} y2={eyeY - 2} stroke="#0f172a" strokeWidth="3.8" strokeLinecap="round" />
                <circle cx={leftEyeX + 2} cy={eyeY + 1} r="2" fill="#ffffff" />
                <circle cx={rightEyeX + 2} cy={eyeY + 1} r="2" fill="#ffffff" />
              </g>
            ) : emotion === 'miedoso' ? (
              <g>
                <circle cx={leftEyeX} cy={eyeY} r="10.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.8" />
                <circle cx={rightEyeX} cy={eyeY} r="10.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.8" />
                <circle cx={leftEyeX} cy={eyeY} r="3.2" fill="#0f172a" />
                <circle cx={rightEyeX} cy={eyeY} r="3.2" fill="#0f172a" />
              </g>
            ) : emotion === 'abrumado' ? (
              <g stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round">
                <path d={`M${leftEyeX - 8} ${eyeY - 6} L${leftEyeX + 5} ${eyeY} L${leftEyeX - 8} ${eyeY + 6}`} fill="none" />
                <path d={`M${rightEyeX + 8} ${eyeY - 6} L${rightEyeX - 5} ${eyeY} L${rightEyeX + 8} ${eyeY + 6}`} fill="none" />
              </g>
            ) : (
              <g>
                <ellipse cx={leftEyeX} cy={eyeY} rx="9.5" ry="11.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                <ellipse cx={rightEyeX} cy={eyeY} rx="9.5" ry="11.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                <ellipse
                  cx={leftEyeX}
                  cy={eyeY + 1}
                  rx="7.5"
                  ry="9.5"
                  fill={
                    character === 'sani'
                      ? 'url(#irisSani)'
                      : character === 'alex'
                      ? 'url(#irisAlex)'
                      : 'url(#irisDuck)'
                  }
                />
                <ellipse
                  cx={rightEyeX}
                  cy={eyeY + 1}
                  rx="7.5"
                  ry="9.5"
                  fill={
                    character === 'sani'
                      ? 'url(#irisSani)'
                      : character === 'alex'
                      ? 'url(#irisAlex)'
                      : 'url(#irisDuck)'
                  }
                />
                <circle cx={leftEyeX} cy={eyeY + 1} r="3.5" fill="#090d16" />
                <circle cx={rightEyeX} cy={eyeY + 1} r="3.5" fill="#090d16" />
                <path d={`M${leftEyeX - 10} ${eyeY - 5} Q${leftEyeX} ${eyeY - 13} ${leftEyeX + 10} ${eyeY - 5}`} fill="none" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
                <path d={`M${rightEyeX - 10} ${eyeY - 5} Q${rightEyeX} ${eyeY - 13} ${rightEyeX + 10} ${eyeY - 5}`} fill="none" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx={leftEyeX - 3.2} cy={eyeY - 4.2} r="3.2" fill="#ffffff" />
                <circle cx={rightEyeX - 3.2} cy={eyeY - 4.2} r="3.2" fill="#ffffff" />
                <circle cx={leftEyeX + 3.2} cy={eyeY + 4.2} r="1.6" fill="#ffffff" opacity="0.9" />
                <circle cx={rightEyeX + 3.2} cy={eyeY + 4.2} r="1.6" fill="#ffffff" opacity="0.9" />
              </g>
            )}

            {/* Boca (Alex & Sani) */}
            {!isDuck && (
              <g>
                {isSpeaking ? (
                  <motion.ellipse
                    cx="100"
                    cy="129"
                    rx="6"
                    ry="4.5"
                    fill="#fb7185"
                    stroke="#0f172a"
                    strokeWidth="2.5"
                    animate={{ ry: [2, 5.5, 2.5, 5, 2] }}
                    transition={{ duration: 0.45, repeat: Infinity }}
                  />
                ) : emotion === 'aburrido' ? (
                  <line x1="92" y1="129" x2="108" y2="129" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                ) : emotion === 'miedoso' || emotion === 'abrumado' || emotion === 'confundido' ? (
                  <path d="M89 130 Q94 124 100 130 Q106 135 111 129" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                ) : emotion === 'pensativo' ? (
                  <circle cx="104" cy="129" r="3.2" fill="none" stroke="#0f172a" strokeWidth="2.8" />
                ) : emotion === 'aprendiendo' || emotion === 'kawaii' ? (
                  <path d="M90 124 Q100 137 110 124 Z" fill="#fb7185" stroke="#0f172a" strokeWidth="2.6" />
                ) : emotion === 'erudito' ? (
                  <path d="M91 127 Q100 133 109 127" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                ) : (
                  <path d="M90 129 Q102 135 113 123" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
                )}
              </g>
            )}

            {/* Sonrojo */}
            {(emotion === 'kawaii' || emotion === 'aprendiendo') && (
              <g opacity={emotion === 'kawaii' ? 0.8 : 0.45}>
                <ellipse cx="66" cy={eyeY + 13} rx="8.5" ry="4.5" fill="#fb7185" />
                <ellipse cx="134" cy={eyeY + 13} rx="8.5" ry="4.5" fill="#fb7185" />
              </g>
            )}

            {/* Lentes */}
            {showGlasses && (
              <g>
                <rect
                  x={leftEyeX - 16}
                  y={eyeY - 12}
                  width="32"
                  height="24"
                  rx="7"
                  fill={isPro ? 'url(#glassShine)' : 'rgba(255,255,255,0.2)'}
                  stroke={isPro ? '#38bdf8' : '#0f172a'}
                  strokeWidth="3.2"
                />
                <rect
                  x={rightEyeX - 16}
                  y={eyeY - 12}
                  width="32"
                  height="24"
                  rx="7"
                  fill={isPro ? 'url(#glassShine)' : 'rgba(255,255,255,0.2)'}
                  stroke={isPro ? '#38bdf8' : '#0f172a'}
                  strokeWidth="3.2"
                />
                <line
                  x1={leftEyeX + 16}
                  y1={eyeY}
                  x2={rightEyeX - 16}
                  y2={eyeY}
                  stroke={isPro ? '#38bdf8' : '#0f172a'}
                  strokeWidth="3.2"
                />
                {isPro && (
                  <motion.g
                    animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.2, 0.85] }}
                    transition={{ duration: 1.3, repeat: Infinity }}
                    style={{ transformOrigin: `${rightEyeX + 12}px ${eyeY - 8}px` }}
                  >
                    <path
                      d={`M${rightEyeX + 12} ${eyeY - 22} L${rightEyeX + 15} ${eyeY - 11} L${rightEyeX + 26} ${eyeY - 8} L${rightEyeX + 15} ${eyeY - 5} L${rightEyeX + 12} ${eyeY + 6} L${rightEyeX + 9} ${eyeY - 5} L${rightEyeX - 2} ${eyeY - 8} L${rightEyeX + 9} ${eyeY - 11} Z`}
                      fill="#ffffff"
                    />
                  </motion.g>
                )}
              </g>
            )}

            {/* Accesorios de estado */}
            {emotion === 'miedoso' && (
              <g stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" opacity="0.85">
                <line x1="76" y1="62" x2="76" y2="82" />
                <line x1="84" y1="60" x2="84" y2="85" />
                <line x1="92" y1="62" x2="92" y2="80" />
              </g>
            )}
            {emotion === 'abrumado' && (
              <motion.path
                d="M152 60 Q162 76 152 84 Q142 76 152 60 Z"
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="2.5"
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
            {emotion === 'confundido' && (
              <g>
                <polygon points="100,14 78,52 122,52" fill="#f43f5e" stroke="#0f172a" strokeWidth="3" />
                <text x="95" y="44" fill="#ffffff" fontSize="18" fontWeight="bold">?</text>
                <text x="150" y="64" fill="#fb7185" fontSize="24" fontWeight="bold">?</text>
                <text x="34" y="72" fill="#fda4af" fontSize="20" fontWeight="bold">?</text>
              </g>
            )}
            {emotion === 'pensativo' && (
              <g>
                <circle cx="152" cy="68" r="5" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2" />
                <circle cx="163" cy="54" r="8" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2" />
                <text x="158" y="58" fill="#0f172a" fontSize="11" fontWeight="bold">...</text>
              </g>
            )}
            {emotion === 'aprendiendo' && (
              <g transform="translate(136, 138)">
                <rect x="0" y="0" width="28" height="34" rx="4" fill="#fef08a" stroke="#0f172a" strokeWidth="2.5" />
                <line x1="6" y1="10" x2="22" y2="10" stroke="#0f172a" strokeWidth="2" />
                <line x1="6" y1="18" x2="20" y2="18" stroke="#0f172a" strokeWidth="2" />
                <line x1="6" y1="26" x2="17" y2="26" stroke="#0f172a" strokeWidth="2" />
              </g>
            )}
            {emotion === 'kawaii' && (
              <g fill="#fde047">
                <motion.text
                  x="28"
                  y="62"
                  fontSize="22"
                  animate={{ scale: [0.85, 1.25, 0.85] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  ✦
                </motion.text>
                <motion.text
                  x="154"
                  y="56"
                  fontSize="20"
                  fill="#f472b6"
                  animate={{ scale: [1.15, 0.85, 1.15] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                >
                  ♥
                </motion.text>
              </g>
            )}
          </motion.g>
        </svg>
      </div>

      {/* Etiqueta de estado (sin botones manuales) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${emotion}-${locale}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="relative z-10 mt-2 flex flex-col items-center text-center"
        >
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold tracking-wide uppercase ${styleMeta.badgeClass}`}
          >
            {label}
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}