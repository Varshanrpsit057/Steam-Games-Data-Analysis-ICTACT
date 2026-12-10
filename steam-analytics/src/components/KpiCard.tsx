import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  label: string;
  numericValue?: number | null;
  formatValue?: (val: number) => string;
  fallbackDisplay?: string;
  subtext: string;
  icon: LucideIcon;
  accent?: 'gold' | 'cyan' | 'emerald' | 'rose' | 'violet';
  deltaText?: string;
  index?: number;
}

const ACCENT_MAP = {
  gold: {
    bar: 'from-[#f2c811] to-amber-500',
    iconBg: 'bg-[#f2c811]/12 text-[#f2c811] border-[#f2c811]/25',
  },
  cyan: {
    bar: 'from-sky-400 to-cyan-500',
    iconBg: 'bg-sky-500/12 text-sky-400 border-sky-500/25',
  },
  emerald: {
    bar: 'from-emerald-400 to-teal-500',
    iconBg: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/25',
  },
  rose: {
    bar: 'from-rose-400 to-pink-500',
    iconBg: 'bg-rose-500/12 text-rose-400 border-rose-500/25',
  },
  violet: {
    bar: 'from-violet-400 to-purple-500',
    iconBg: 'bg-violet-500/12 text-violet-400 border-violet-500/25',
  },
};

function useAnimatedNumber(target: number | null | undefined, reduceMotion: boolean | null): number | null {
  const [display, setDisplay] = useState<number | null>(target ?? null);
  const prevRef = useRef<number>(target ?? 0);

  useEffect(() => {
    if (target === null || target === undefined || Number.isNaN(target)) {
      setDisplay(null);
      return;
    }
    if (reduceMotion) {
      prevRef.current = target;
      setDisplay(target);
      return;
    }

    const startVal = prevRef.current;
    const diff = target - startVal;
    if (Math.abs(diff) < 0.001) {
      prevRef.current = target;
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const duration = 360;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + diff * eased;
      setDisplay(current);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevRef.current = target;
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, reduceMotion]);

  return display;
}

export function KpiCard({
  label,
  numericValue,
  formatValue,
  fallbackDisplay = '—',
  subtext,
  icon: Icon,
  accent = 'gold',
  deltaText,
  index = 0,
}: KpiCardProps) {
  const style = ACCENT_MAP[accent];
  const reduceMotion = useReducedMotion();
  const animated = useAnimatedNumber(numericValue, reduceMotion);

  const renderedValue =
    animated !== null && formatValue ? formatValue(animated) : fallbackDisplay;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index, 7) * 0.03 }}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      className="bi-card relative flex flex-col justify-between overflow-hidden rounded-2xl p-5 min-h-[132px]"
    >
      <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${style.bar}`} />

      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 leading-snug">
          {label}
        </span>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${style.iconBg}`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-3 font-mono-num text-2xl sm:text-[26px] font-extrabold tracking-tight text-white leading-tight">
        {renderedValue}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 leading-relaxed">
        <span className="break-words">{subtext}</span>
        {deltaText && (
          <span className="shrink-0 rounded-full bg-slate-800/90 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 border border-slate-700">
            {deltaText}
          </span>
        )}
      </div>
    </motion.div>
  );
}
