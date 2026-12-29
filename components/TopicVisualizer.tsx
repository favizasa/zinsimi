'use client';

import { motion } from 'motion/react';
import { getSubtopicBySlug } from '@/lib/curriculum';
import type { Locale } from '@/lib/types';

interface TopicVisualizerProps {
  slug: string;
  intelligence: number;
  confusion: number;
  locale?: Locale;
}

const HEADER_LABEL: Record<Locale, { sim: string; alert: string; active: string }> = {
  en: { sim: 'Live Concept Visualizer', alert: 'Misconception Detected', active: 'Concept Synced' },
  es: { sim: 'Visualizador de Conceptos', alert: 'Error Detectado', active: 'Concepto Sincronizado' },
  zh: { sim: '实时概念可视化', alert: '检测到概念误解', active: '概念已同步' },
  hi: { sim: 'लाइव अवधारणा विज़ुअलाइज़र', alert: 'ग़लतफ़हमी मिली', active: 'अवधारणा सक्रिय' },
  fr: { sim: 'Visualiseur de Concepts', alert: 'Erreur Détectée', active: 'Concept Synchronisé' },
};

export default function TopicVisualizer({
  slug,
  intelligence,
  confusion,
  locale = 'en',
}: TopicVisualizerProps) {
  const isOverflow = confusion >= 45;
  const subtopic = getSubtopicBySlug(slug);
  const localizedConcepts = subtopic.localized[locale].concepts;
  const hdr = HEADER_LABEL[locale];
  const unlockedCount = Math.min(
    subtopic.concepts.length,
    Math.round((intelligence / 100) * subtopic.concepts.length)
  );

  // Visualización especial para Búsqueda Binaria
  if (slug === 'busqueda-binaria-logaritmos') {
    const stepsCompleted = Math.min(6, Math.max(1, Math.ceil((intelligence / 100) * 6)));
    const remainingBoxes = Math.max(1, Math.round(64 / Math.pow(2, stepsCompleted - 1)));

    return (
      <div className="rounded-xl border border-slate-700/70 bg-slate-900/75 p-3">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span>O(log₂ n) · 64 → {remainingBoxes}</span>
          <span className={isOverflow ? 'text-rose-400' : 'text-amber-300'}>
            {isOverflow ? hdr.alert : `${stepsCompleted}/6`}
          </span>
        </div>
        <div className="grid grid-cols-8 gap-1">
          {Array.from({ length: 16 }).map((_, idx) => {
            const activeCount = Math.max(1, Math.ceil((remainingBoxes / 64) * 16));
            const isActive = isOverflow ? true : idx < activeCount;
            const isTarget = !isOverflow && idx === Math.floor(activeCount / 2);
            return (
              <motion.div
                key={idx}
                animate={{
                  scale: isTarget ? 1.08 : 1,
                  opacity: isActive ? 1 : 0.2,
                }}
                className={`h-4 rounded text-center font-mono text-[9px] leading-4 ${
                  isOverflow
                    ? 'bg-rose-500/40 text-rose-100'
                    : isTarget
                    ? 'bg-amber-400 font-bold text-slate-950'
                    : isActive
                    ? 'bg-sky-500/50 text-sky-100'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                {isTarget ? '★' : idx * 4}
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // Mapa vivo de nodos conceptuales para los 9 subtemas
  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-900/75 p-3">
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        <span>{hdr.sim}</span>
        <span className={isOverflow ? 'text-rose-400' : 'text-cyan-400'}>
          {isOverflow
            ? hdr.alert
            : `${unlockedCount}/${subtopic.concepts.length} ${hdr.active}`}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {subtopic.concepts.map((concept, idx) => {
          const unlocked = !isOverflow && idx < unlockedCount;
          const label = localizedConcepts[concept.key] || concept.label;
          return (
            <motion.div
              key={concept.key}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                isOverflow
                  ? 'border-rose-500/50 bg-rose-950/50 text-rose-200'
                  : unlocked
                  ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400'
              }`}
            >
              <span className="mr-1">{isOverflow ? '⚠' : unlocked ? '✓' : '○'}</span>
              {label}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}