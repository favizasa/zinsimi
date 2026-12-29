'use client';

import { motion } from 'motion/react';
import type { Locale } from '@/lib/types';

interface TopicVisualizerProps {
  slug: string;
  intelligence: number;
  confusion: number;
  locale?: Locale;
}

const VIS_TEXT: Record<
  Locale,
  {
    stackTitle: string;
    noBase: string;
    lifo: string;
    baseSolved: string;
    emptyStack: string;
    binTitle: string;
    unsorted: string;
    stepLabel: (s: number, boxes: number) => string;
    memTitle: string;
    mutationWarn: string;
    byValue: string;
    byRef: string;
  }
> = {
  en: {
    stackTitle: 'Simulator: Call Stack',
    noBase: 'No Base Case!',
    lifo: 'LIFO Order',
    baseSolved: 'base case = 1 ✓',
    emptyStack: 'Empty Call Stack',
    binTitle: 'Simulator: 64 Boxes · O(log₂ n)',
    unsorted: 'Unsorted list ✗',
    stepLabel: (s, b) => `Step ${s}/6 → ${b} boxes`,
    memTitle: 'Simulator: Memory (Value vs. Ref)',
    mutationWarn: 'Unexpected mutation',
    byValue: 'By Value (copy)',
    byRef: 'By Reference (→)',
  },
  es: {
    stackTitle: 'Simulador: Pila de Llamadas',
    noBase: '¡Sin Caso Base!',
    lifo: 'Orden LIFO',
    baseSolved: 'caso base = 1 ✓',
    emptyStack: 'Call Stack vacío',
    binTitle: 'Simulador: 64 Cajas · O(log₂ n)',
    unsorted: 'Lista desordenada ✗',
    stepLabel: (s, b) => `Paso ${s}/6 → ${b} cajas`,
    memTitle: 'Simulador: Memoria (Valor vs. Ref)',
    mutationWarn: 'Mutación inesperada',
    byValue: 'Por Valor (copia)',
    byRef: 'Por Referencia (→)',
  },
  zh: {
    stackTitle: '模拟器：调用栈 (Call Stack)',
    noBase: '缺少基准条件！',
    lifo: '后进先出 LIFO',
    baseSolved: '基准条件 = 1 ✓',
    emptyStack: '调用栈为空',
    binTitle: '模拟器：64 个盒子 · O(log₂ n)',
    unsorted: '未排序列表 ✗',
    stepLabel: (s, b) => `第 ${s}/6 步 → 剩余 ${b} 个`,
    memTitle: '模拟器：内存（值 vs 引用）',
    mutationWarn: '意外修改数据',
    byValue: '按值传递（副本）',
    byRef: '按引用传递 (→)',
  },
  hi: {
    stackTitle: 'सिम्युलेटर: कॉल स्टैक',
    noBase: 'बेस केस नहीं है!',
    lifo: 'LIFO क्रम',
    baseSolved: 'बेस केस = 1 ✓',
    emptyStack: 'कॉल स्टैक खाली',
    binTitle: 'सिम्युलेटर: 64 बॉक्स · O(log₂ n)',
    unsorted: 'अक्रमित सूची ✗',
    stepLabel: (s, b) => `चरण ${s}/6 → ${b} बॉक्स`,
    memTitle: 'सिम्युलेटर: मेमोरी (वैल्यू बनाम रेफ़रेंस)',
    mutationWarn: 'अप्रत्याशित बदलाव',
    byValue: 'बाय वैल्यू (कॉपी)',
    byRef: 'बाय रेफ़रेंस (→)',
  },
  fr: {
    stackTitle: "Simulateur : Pile d'Appels",
    noBase: 'Sans Cas de Base !',
    lifo: 'Ordre LIFO',
    baseSolved: 'cas de base = 1 ✓',
    emptyStack: "Pile d'appels vide",
    binTitle: 'Simulateur : 64 Cases · O(log₂ n)',
    unsorted: 'Liste non triée ✗',
    stepLabel: (s, b) => `Étape ${s}/6 → ${b} cases`,
    memTitle: 'Simulateur : Mémoire (Valeur vs Réf)',
    mutationWarn: 'Mutation inattendue',
    byValue: 'Par Valeur (copie)',
    byRef: 'Par Référence (→)',
  },
};

export default function TopicVisualizer({
  slug,
  intelligence,
  confusion,
  locale = 'en',
}: TopicVisualizerProps) {
  const isOverflow = confusion >= 45;
  const copy = VIS_TEXT[locale];

  if (slug === 'recursividad-pila') {
    const stackFrames = isOverflow
      ? ['f(∞)', 'f(∞)', 'f(∞)', 'STACK OVERFLOW']
      : intelligence >= 70
      ? [copy.baseSolved, 'f(2) → 2', 'f(3) → 6']
      : intelligence >= 25
      ? ['f(1) ?', 'f(2)', 'f(3)']
      : [copy.emptyStack];

    return (
      <div className="rounded-xl border border-slate-700/70 bg-slate-900/70 p-3">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span>{copy.stackTitle}</span>
          <span className={isOverflow ? 'text-rose-400' : 'text-cyan-400'}>
            {isOverflow ? copy.noBase : copy.lifo}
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
          <span>{copy.binTitle}</span>
          <span className={isOverflow ? 'text-rose-400' : 'text-amber-300'}>
            {isOverflow ? copy.unsorted : copy.stepLabel(stepsCompleted, remainingBoxes)}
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

  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-900/70 p-3">
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        <span>{copy.memTitle}</span>
        <span className={isOverflow ? 'text-rose-400' : 'text-violet-300'}>
          {isOverflow ? copy.mutationWarn : '0xA4'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 font-mono text-xs">
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-2 text-center">
          <div className="text-[10px] text-emerald-300">{copy.byValue}</div>
          <div className="mt-1 text-slate-100">a=5 | b=5</div>
        </div>
        <div
          className={`rounded-lg border p-2 text-center ${
            isOverflow
              ? 'border-rose-500/60 bg-rose-950/50'
              : 'border-violet-500/40 bg-violet-950/30'
          }`}
        >
          <div className="text-[10px] text-violet-300">{copy.byRef}</div>
          <div className="mt-1 text-slate-100">
            {intelligence >= 50 ? 'x, y → [0xA4]' : 'x → [ ? ]'}
          </div>
        </div>
      </div>
    </div>
  );
}