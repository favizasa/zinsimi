'use client';

import { motion } from 'motion/react';

interface TopicVisualizerProps {
  slug: string;
  intelligence: number;
  confusion: number;
}

export default function TopicVisualizer({
  slug,
  intelligence,
  confusion,
}: TopicVisualizerProps) {
  const isOverflow = confusion >= 45;

  if (slug === 'recursividad-pila') {
    const stackFrames = isOverflow
      ? ['f(∞)', 'f(∞)', 'f(∞)', 'STACK OVERFLOW']
      : intelligence >= 70
      ? ['caso base = 1 ✓', 'f(2) → 2', 'f(3) → 6']
      : intelligence >= 25
      ? ['f(1) ?', 'f(2)', 'f(3)']
      : ['Call Stack vacío'];

    return (
      <div className="rounded-xl border border-slate-700/70 bg-slate-900/70 p-3">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span>Simulador: Pila de Llamadas (Call Stack)</span>
          <span className={isOverflow ? 'text-rose-400' : 'text-cyan-400'}>
            {isOverflow ? '¡Sin Caso Base!' : 'Orden LIFO'}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {stackFrames.map((frame, i) => (
            <motion.div
              key={`${frame}-${i}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`rounded-lg border px-3 py-1 text-center font-mono text-xs font-semibold ${
                isOverflow
                  ? 'border-rose-500/60 bg-rose-950/60 text-rose-200'
                  : i === 0 && intelligence >= 70
                  ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-200'
                  : 'border-cyan-500/40 bg-cyan-950/40 text-cyan-200'
              }`}
            >
              {frame}
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'busqueda-binaria-logaritmos') {
    const stepsCompleted = Math.min(6, Math.max(1, Math.ceil((intelligence / 100) * 6)));
    const remainingBoxes = Math.max(1, Math.round(64 / Math.pow(2, stepsCompleted - 1)));

    return (
      <div className="rounded-xl border border-slate-700/70 bg-slate-900/70 p-3">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span>Simulador: 64 Cajas · O(log₂ n)</span>
          <span className={isOverflow ? 'text-rose-400' : 'text-amber-300'}>
            {isOverflow ? 'Lista desordenada ✗' : `Paso ${stepsCompleted}/6 → ${remainingBoxes} cajas`}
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

  // Memoria: Paso por Valor vs. Referencia
  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-900/70 p-3">
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        <span>Simulador: Memoria (Valor vs. Referencia)</span>
        <span className={isOverflow ? 'text-rose-400' : 'text-violet-300'}>
          {isOverflow ? 'Mutación inesperada' : 'Dirección 0xA4'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 font-mono text-xs">
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-2 text-center">
          <div className="text-[10px] text-emerald-300">Por Valor (copia)</div>
          <div className="mt-1 text-slate-100">a=5 | b=5</div>
        </div>
        <div
          className={`rounded-lg border p-2 text-center ${
            isOverflow
              ? 'border-rose-500/60 bg-rose-950/50'
              : 'border-violet-500/40 bg-violet-950/30'
          }`}
        >
          <div className="text-[10px] text-violet-300">Por Referencia (→)</div>
          <div className="mt-1 text-slate-100">
            {intelligence >= 50 ? 'x, y → [0xA4]' : 'x → [ ? ]'}
          </div>
        </div>
      </div>
    </div>
  );
}