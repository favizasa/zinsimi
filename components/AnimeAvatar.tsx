'use client';

import { motion, AnimatePresence } from 'motion/react';
import type { AvatarCharacter, AvatarEmotion } from '@/lib/types';

interface AnimeAvatarProps {
  character: AvatarCharacter;
  color: string;
  emotion: AvatarEmotion;
  size?: 'sm' | 'md' | 'lg';
}

export const EMOTION_META: Record<
  AvatarEmotion,
  { label: string; badgeClass: string; glowClass: string; tagline: string }
> = {
  aburrido: {
    label: 'Aburrido',
    badgeClass: 'bg-slate-700/80 text-slate-200 border-slate-500/40',
    glowClass: 'from-slate-500/20 via-slate-800/10 to-transparent',
    tagline: 'Esperando que empieces a explicar...',
  },
  miedoso: {
    label: 'Miedoso',
    badgeClass: 'bg-indigo-950/90 text-indigo-200 border-indigo-400/40',
    glowClass: 'from-indigo-600/25 via-slate-900/10 to-transparent',
    tagline: '¡Nervioso por no dominar el tema!',
  },
  abrumado: {
    label: 'Abrumado',
    badgeClass: 'bg-orange-950/90 text-orange-200 border-orange-400/50',
    glowClass: 'from-orange-500/25 via-red-900/10 to-transparent',
    tagline: '¡Demasiada información de golpe!',
  },
  confundido: {
    label: 'Confundido',
    badgeClass: 'bg-rose-950/90 text-rose-200 border-rose-400/50',
    glowClass: 'from-rose-500/30 via-purple-900/10 to-transparent',
    tagline: 'Algo en su memoria no cuadra...',
  },
  pensativo: {
    label: 'Pensativo',
    badgeClass: 'bg-sky-950/90 text-sky-200 border-sky-400/50',
    glowClass: 'from-sky-500/25 via-blue-900/10 to-transparent',
    tagline: 'Conectando ideas en su cabeza...',
  },
  aprendiendo: {
    label: 'Aprendiendo',
    badgeClass: 'bg-emerald-950/90 text-emerald-200 border-emerald-400/50',
    glowClass: 'from-emerald-500/25 via-teal-900/10 to-transparent',
    tagline: '¡Tomando notas a toda velocidad!',
  },
  kawaii: {
    label: 'Kawaii',
    badgeClass: 'bg-pink-950/90 text-pink-200 border-pink-400/50',
    glowClass: 'from-pink-500/30 via-fuchsia-900/10 to-transparent',
    tagline: '¡Le encanta cómo le explicas!',
  },
  erudito: {
    label: 'Erudito',
    badgeClass: 'bg-violet-950/90 text-violet-200 border-violet-400/50',
    glowClass: 'from-violet-500/30 via-indigo-900/15 to-transparent',
    tagline: 'Lentes activados: pensamiento estructurado.',
  },
  inteligente_pro: {
    label: 'Inteligente PRO',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/70',
    glowClass: 'from-amber-400/35 via-cyan-500/20 to-transparent',
    tagline: '¡Modo Pensamiento PRO desbloqueado!',
  },
};

const SIZE_MAP = {
  sm: 'w-28 h-28',
  md: 'w-44 h-44',
  lg: 'w-56 h-56 sm:w-64 sm:h-64',
};

function getMotionProps(emotion: AvatarEmotion) {
  switch (emotion) {
    case 'miedoso':
      return {
        animate: { x: [-2, 2, -2, 2, 0], y: [0, 1, 0] },
        transition: { duration: 0.45, repeat: Infinity, ease: 'easeInOut' as const },
      };
    case 'confundido':
      return {
        animate: { rotate: [-4, 4, -4], y: [0, -3, 0] },
        transition: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' as const },
      };
    case 'abrumado':
      return {
        animate: { scale: [1, 1.03, 0.98, 1], y: [0, -2, 2, 0] },
        transition: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' as const },
      };
    case 'kawaii':
      return {
        animate: { y: [0, -10, 0], scale: [1, 1.04, 1] },
        transition: { duration: 1.1, repeat: Infinity, ease: 'easeInOut' as const },
      };
    case 'inteligente_pro':
      return {
        animate: { y: [0, -8, 0] },
        transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' as const },
      };
    case 'aburrido':
      return {
        animate: { y: [0, 3, 0] },
        transition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' as const },
      };
    default:
      return {
        animate: { y: [0, -5, 0] },
        transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' as const },
      };
  }
}

export default function AnimeAvatar({
  character,
  color,
  emotion,
  size = 'lg',
}: AnimeAvatarProps) {
  const meta = EMOTION_META[emotion];
  const bodyMotion = getMotionProps(emotion);
  const showGlasses = emotion === 'erudito' || emotion === 'inteligente_pro';
  const isPro = emotion === 'inteligente_pro';
  const isDuck = character === 'duck';

  const eyeY = isDuck ? 102 : 108;
  const leftEyeX = isDuck ? 78 : 77;
  const rightEyeX = isDuck ? 122 : 123;

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Aura trasera reactiva */}
      <div
        className={`pointer-events-none absolute inset-0 rounded-full bg-radial ${meta.glowClass} blur-2xl`}
      />

      <motion.div
        className={`relative ${SIZE_MAP[size]}`}
        animate={bodyMotion.animate}
        transition={bodyMotion.transition}
      >
        <svg
          viewBox="0 0 200 200"
          className="h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
          aria-label={`Avatar ${character} en estado ${meta.label}`}
        >
          <defs>
            <linearGradient id="proAura" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.15" />
            </linearGradient>
          </defs>

          {/* Anillo energético en Modo PRO */}
          {isPro && (
            <motion.circle
              cx="100"
              cy="104"
              r="86"
              fill="none"
              stroke="url(#proAura)"
              strokeWidth="3.5"
              strokeDasharray="14 8"
              animate={{ rotate: 360 }}
              transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '100px 104px' }}
            />
          )}

          {/* ================= PERSONAJE: EL PATO ================= */}
          {character === 'duck' && (
            <g>
              {/* Cuerpo regordete */}
              <ellipse cx="100" cy="158" rx="48" ry="32" fill={color} stroke="#1e293b" strokeWidth="3.5" />
              {/* Sombra suave en el cuerpo */}
              <path d="M56 160 Q100 190 144 160 Q135 186 100 188 Q65 186 56 160 Z" fill="rgba(0,0,0,0.12)" />
              {/* Alitas */}
              <ellipse cx="52" cy="154" rx="14" ry="22" transform="rotate(18 52 154)" fill={color} stroke="#1e293b" strokeWidth="3.5" />
              <ellipse cx="148" cy="154" rx="14" ry="22" transform="rotate(-18 148 154)" fill={color} stroke="#1e293b" strokeWidth="3.5" />
              {/* Cabeza */}
              <circle cx="100" cy="100" r="49" fill={color} stroke="#1e293b" strokeWidth="3.5" />
              {/* Mechón anime en la cabeza */}
              <path
                d="M95 52 Q86 32 103 42 Q112 26 113 48 Q123 38 118 54"
                fill={color}
                stroke="#1e293b"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* Corbata / moño de erudito */}
              {showGlasses && (
                <g>
                  <polygon points="100,152 86,144 86,160" fill="#6366f1" stroke="#1e293b" strokeWidth="2.5" />
                  <polygon points="100,152 114,144 114,160" fill="#6366f1" stroke="#1e293b" strokeWidth="2.5" />
                  <circle cx="100" cy="152" r="4.5" fill="#fbbf24" stroke="#1e293b" strokeWidth="2" />
                </g>
              )}
              {/* Pico del pato (cambia según emoción) */}
              {emotion === 'aburrido' || emotion === 'miedoso' ? (
                <ellipse cx="100" cy="122" rx="14" ry="8" fill="#fb923c" stroke="#1e293b" strokeWidth="3" />
              ) : emotion === 'confundido' || emotion === 'abrumado' ? (
                <path d="M86 122 Q94 113 100 122 Q106 130 114 120 Q108 134 92 132 Z" fill="#fb923c" stroke="#1e293b" strokeWidth="3" />
              ) : (
                <g>
                  <path d="M84 118 Q100 110 116 118 Q112 132 100 132 Q88 132 84 118 Z" fill="#fb923c" stroke="#1e293b" strokeWidth="3" />
                  <path d="M89 121 Q100 127 111 121" fill="none" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" />
                </g>
              )}
            </g>
          )}

          {/* ================= PERSONAJE: ALEX ================= */}
          {character === 'alex' && (
            <g>
              {/* Hoodie / Sudadera */}
              <path
                d="M50 190 Q54 150 100 148 Q146 150 150 190 Z"
                fill={showGlasses ? '#312e81' : '#2563eb'}
                stroke="#0f172a"
                strokeWidth="3.5"
              />
              {/* Cuello de camisa/hoodie */}
              <path d="M84 148 L100 166 L116 148" fill="#e2e8f0" stroke="#0f172a" strokeWidth="3" />
              {/* Cuello */}
              <rect x="90" y="136" width="20" height="18" rx="6" fill={color} stroke="#0f172a" strokeWidth="3" />
              {/* Cabello trasero */}
              <path d="M46 105 Q46 42 100 40 Q154 42 154 105 L146 122 L54 122 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="3.5" />
              {/* Orejas */}
              <circle cx="54" cy="108" r="8" fill={color} stroke="#0f172a" strokeWidth="3" />
              <circle cx="146" cy="108" r="8" fill={color} stroke="#0f172a" strokeWidth="3" />
              {/* Rostro anime */}
              <path
                d="M58 92 Q58 58 100 58 Q142 58 142 92 Q142 138 100 144 Q58 138 58 92 Z"
                fill={color}
                stroke="#0f172a"
                strokeWidth="3.5"
              />
              {/* Flequillo anime puntiagudo de Alex */}
              <path
                d="M50 96 Q54 48 100 44 Q146 48 150 96 L138 78 L128 94 L116 74 L100 92 L85 74 L74 93 L63 78 Z"
                fill="#1e293b"
                stroke="#0f172a"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* ================= PERSONAJE: SANI ================= */}
          {character === 'sani' && (
            <g>
              {/* Melena trasera larga de Sani */}
              <path
                d="M44 106 Q42 40 100 38 Q158 40 156 106 L164 178 Q138 186 128 164 L72 164 Q62 186 36 178 Z"
                fill="#4c1d95"
                stroke="#0f172a"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* Uniforme / suéter */}
              <path
                d="M52 190 Q58 150 100 148 Q142 150 148 190 Z"
                fill={showGlasses ? '#7c3aed' : '#ec4899'}
                stroke="#0f172a"
                strokeWidth="3.5"
              />
              <path d="M84 148 L100 164 L116 148" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
              {/* Cuello */}
              <rect x="91" y="136" width="18" height="16" rx="6" fill={color} stroke="#0f172a" strokeWidth="3" />
              {/* Orejas */}
              <circle cx="56" cy="108" r="7.5" fill={color} stroke="#0f172a" strokeWidth="3" />
              <circle cx="144" cy="108" r="7.5" fill={color} stroke="#0f172a" strokeWidth="3" />
              {/* Rostro anime */}
              <path
                d="M59 92 Q59 58 100 58 Q141 58 141 92 Q140 138 100 144 Q60 138 59 92 Z"
                fill={color}
                stroke="#0f172a"
                strokeWidth="3.5"
              />
              {/* Flequillo anime de Sani + pinza estrella */}
              <path
                d="M54 96 Q56 48 100 44 Q144 48 146 96 L136 82 L120 90 L108 75 L96 90 L82 76 L68 90 Z"
                fill="#4c1d95"
                stroke="#0f172a"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Pinza brillante en el cabello */}
              <polygon
                points="132,66 135,73 142,73 136,77 138,84 132,80 126,84 128,77 122,73 129,73"
                fill="#fde047"
                stroke="#0f172a"
                strokeWidth="2"
              />
            </g>
          )}

          {/* ================= CAPA DE EMOCIONES: OJOS ================= */}
          {emotion === 'confundido' ? (
            <g stroke="#0f172a" strokeWidth="3" fill="none" strokeLinecap="round">
              {/* Ojos en espiral modo "burro" */}
              <path d={`M${leftEyeX} ${eyeY} m-9,0 a9,9 0 1,0 18,0 a7,7 0 1,0 -14,0 a4,4 0 1,0 8,0`} />
              <path d={`M${rightEyeX} ${eyeY} m-9,0 a9,9 0 1,0 18,0 a7,7 0 1,0 -14,0 a4,4 0 1,0 8,0`} />
            </g>
          ) : emotion === 'kawaii' ? (
            <g stroke="#0f172a" strokeWidth="4" fill="none" strokeLinecap="round">
              {/* Ojos cerrados felices ^ ^ */}
              <path d={`M${leftEyeX - 10} ${eyeY + 3} Q${leftEyeX} ${eyeY - 10} ${leftEyeX + 10} ${eyeY + 3}`} />
              <path d={`M${rightEyeX - 10} ${eyeY + 3} Q${rightEyeX} ${eyeY - 10} ${rightEyeX + 10} ${eyeY + 3}`} />
            </g>
          ) : emotion === 'aburrido' ? (
            <g>
              {/* Ojos entrecerrados */}
              <ellipse cx={leftEyeX} cy={eyeY + 2} rx="8" ry="6" fill="#0f172a" />
              <ellipse cx={rightEyeX} cy={eyeY + 2} rx="8" ry="6" fill="#0f172a" />
              <line x1={leftEyeX - 11} y1={eyeY - 2} x2={leftEyeX + 11} y2={eyeY - 2} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
              <line x1={rightEyeX - 11} y1={eyeY - 2} x2={rightEyeX + 11} y2={eyeY - 2} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
              <circle cx={leftEyeX + 2} cy={eyeY + 1} r="2" fill="#ffffff" />
              <circle cx={rightEyeX + 2} cy={eyeY + 1} r="2" fill="#ffffff" />
            </g>
          ) : emotion === 'miedoso' ? (
            <g>
              {/* Ojos grandes temblorosos con pupila diminuta */}
              <circle cx={leftEyeX} cy={eyeY} r="10" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
              <circle cx={rightEyeX} cy={eyeY} r="10" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
              <circle cx={leftEyeX} cy={eyeY} r="3" fill="#0f172a" />
              <circle cx={rightEyeX} cy={eyeY} r="3" fill="#0f172a" />
            </g>
          ) : emotion === 'abrumado' ? (
            <g stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round">
              {/* Ojos apretados > < */}
              <path d={`M${leftEyeX - 8} ${eyeY - 6} L${leftEyeX + 5} ${eyeY} L${leftEyeX - 8} ${eyeY + 6}`} fill="none" />
              <path d={`M${rightEyeX + 8} ${eyeY - 6} L${rightEyeX - 5} ${eyeY} L${rightEyeX + 8} ${eyeY + 6}`} fill="none" />
            </g>
          ) : (
            <g>
              {/* Ojos anime brillantes (pensativo, aprendiendo, erudito, inteligente_pro) */}
              <ellipse cx={leftEyeX} cy={eyeY} rx="9" ry="11" fill="#0f172a" />
              <ellipse cx={rightEyeX} cy={eyeY} rx="9" ry="11" fill="#0f172a" />
              {/* Iris de color */}
              <ellipse
                cx={leftEyeX}
                cy={eyeY + 2}
                rx="6"
                ry="7"
                fill={character === 'sani' ? '#a855f7' : character === 'alex' ? '#38bdf8' : '#0f172a'}
              />
              <ellipse
                cx={rightEyeX}
                cy={eyeY + 2}
                rx="6"
                ry="7"
                fill={character === 'sani' ? '#a855f7' : character === 'alex' ? '#38bdf8' : '#0f172a'}
              />
              {/* Brillos anime */}
              <circle cx={leftEyeX - 3} cy={eyeY - 4} r="3.2" fill="#ffffff" />
              <circle cx={rightEyeX - 3} cy={eyeY - 4} r="3.2" fill="#ffffff" />
              <circle cx={leftEyeX + 3} cy={eyeY + 4} r="1.5" fill="#ffffff" />
              <circle cx={rightEyeX + 3} cy={eyeY + 4} r="1.5" fill="#ffffff" />
            </g>
          )}

          {/* ================= BOCA (solo para Alex y Sani) ================= */}
          {!isDuck && (
            <g>
              {emotion === 'aburrido' && (
                <line x1="92" y1="129" x2="108" y2="129" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
              )}
              {(emotion === 'miedoso' || emotion === 'abrumado' || emotion === 'confundido') && (
                <path d="M89 130 Q94 124 100 130 Q106 135 111 129" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
              )}
              {emotion === 'pensativo' && (
                <circle cx="104" cy="129" r="3.5" fill="none" stroke="#0f172a" strokeWidth="3" />
              )}
              {(emotion === 'aprendiendo' || emotion === 'kawaii') && (
                <path d="M90 124 Q100 137 110 124 Z" fill="#fb7185" stroke="#0f172a" strokeWidth="2.8" />
              )}
              {emotion === 'erudito' && (
                <path d="M91 127 Q100 133 109 127" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
              )}
              {emotion === 'inteligente_pro' && (
                <path d="M90 129 Q102 135 113 123" fill="none" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
              )}
            </g>
          )}

          {/* ================= SONROJO KAWAII ================= */}
          {(emotion === 'kawaii' || emotion === 'aprendiendo') && (
            <g opacity={emotion === 'kawaii' ? 0.75 : 0.4}>
              <ellipse cx="66" cy={eyeY + 13} rx="8" ry="4.5" fill="#fb7185" />
              <ellipse cx="134" cy={eyeY + 13} rx="8" ry="4.5" fill="#fb7185" />
            </g>
          )}

          {/* ================= LENTES INTELIGENTES (Erudito & PRO) ================= */}
          {showGlasses && (
            <g>
              <rect
                x={leftEyeX - 16}
                y={eyeY - 12}
                width="32"
                height="24"
                rx="7"
                fill={isPro ? 'url(#glassShine)' : 'rgba(255,255,255,0.22)'}
                stroke={isPro ? '#38bdf8' : '#0f172a'}
                strokeWidth="3.5"
              />
              <rect
                x={rightEyeX - 16}
                y={eyeY - 12}
                width="32"
                height="24"
                rx="7"
                fill={isPro ? 'url(#glassShine)' : 'rgba(255,255,255,0.22)'}
                stroke={isPro ? '#38bdf8' : '#0f172a'}
                strokeWidth="3.5"
              />
              <line
                x1={leftEyeX + 16}
                y1={eyeY}
                x2={rightEyeX - 16}
                y2={eyeY}
                stroke={isPro ? '#38bdf8' : '#0f172a'}
                strokeWidth="3.5"
              />
              {/* Destello blanco anime en Modo PRO */}
              {isPro && (
                <motion.g
                  animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.15, 0.9] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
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

          {/* ================= ACCESORIOS DE ESTADO ANIME ================= */}
          {/* Líneas azules de miedo */}
          {emotion === 'miedoso' && (
            <g stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" opacity="0.85">
              <line x1="76" y1="62" x2="76" y2="82" />
              <line x1="84" y1="60" x2="84" y2="85" />
              <line x1="92" y1="62" x2="92" y2="80" />
            </g>
          )}

          {/* Gota de sudor gigante en Abrumado */}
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

          {/* Signos de interrogación + gorro cómico en Confundido */}
          {emotion === 'confundido' && (
            <g>
              <polygon points="100,14 78,52 122,52" fill="#f43f5e" stroke="#0f172a" strokeWidth="3" />
              <text x="95" y="44" fill="#ffffff" fontSize="18" fontWeight="bold">?</text>
              <text x="150" y="64" fill="#fb7185" fontSize="24" fontWeight="bold">?</text>
              <text x="34" y="72" fill="#fda4af" fontSize="20" fontWeight="bold">?</text>
            </g>
          )}

          {/* Burbuja pensativa */}
          {emotion === 'pensativo' && (
            <g>
              <circle cx="152" cy="68" r="5" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2" />
              <circle cx="163" cy="54" r="8" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2" />
              <text x="158" y="58" fill="#0f172a" fontSize="11" fontWeight="bold">...</text>
            </g>
          )}

          {/* Libreta de notas en Aprendiendo */}
          {emotion === 'aprendiendo' && (
            <g transform="translate(136, 138)">
              <rect x="0" y="0" width="28" height="34" rx="4" fill="#fef08a" stroke="#0f172a" strokeWidth="2.5" />
              <line x1="6" y1="10" x2="22" y2="10" stroke="#0f172a" strokeWidth="2" />
              <line x1="6" y1="18" x2="20" y2="18" stroke="#0f172a" strokeWidth="2" />
              <line x1="6" y1="26" x2="17" y2="26" stroke="#0f172a" strokeWidth="2" />
            </g>
          )}

          {/* Estrellitas Kawaii */}
          {emotion === 'kawaii' && (
            <g fill="#fde047">
              <motion.text
                x="28"
                y="62"
                fontSize="22"
                animate={{ scale: [0.8, 1.25, 0.8] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              >
                ✦
              </motion.text>
              <motion.text
                x="154"
                y="56"
                fontSize="20"
                fill="#f472b6"
                animate={{ scale: [1.1, 0.8, 1.1] }}
                transition={{ duration: 1.1, repeat: Infinity }}
              >
                ♥
              </motion.text>
            </g>
          )}
        </svg>
      </motion.div>

      {/* Etiqueta animada de la emoción */}
      <AnimatePresence mode="wait">
        <motion.div
          key={emotion}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="mt-2 flex flex-col items-center text-center"
        >
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold tracking-wide uppercase ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}