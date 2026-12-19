import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Counter } from './Counter';
import { cn } from '@/utils/fitness';

interface StatTileProps {
  label: string;
  value: number | string;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  icon: ReactNode;
  hint?: string;
  trend?: { value: string; direction: 'up' | 'down' | 'flat'; positive?: boolean };
  tone?: 'volt' | 'mint' | 'sky' | 'amber' | 'rose';
  index?: number;
  animate?: boolean;
}

const TONES = {
  volt: 'bg-volt-400/10 text-volt-300 border-volt-400/20',
  mint: 'bg-mint-400/10 text-mint-300 border-mint-400/20',
  sky: 'bg-sky-400/10 text-sky-300 border-sky-400/20',
  amber: 'bg-amber-400/10 text-amber-300 border-amber-400/20',
  rose: 'bg-rose-400/10 text-rose-300 border-rose-400/20',
};

export function StatTile({
  label,
  value,
  suffix,
  prefix,
  decimals = 0,
  icon,
  hint,
  trend,
  tone = 'volt',
  index = 0,
  animate = true,
}: StatTileProps) {
  const reduceMotion = useReducedMotion();
  const TrendIcon = trend?.direction === 'up' ? ArrowUpRight : trend?.direction === 'down' ? ArrowDownRight : Minus;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      className="glass-card glass-card-hover group relative overflow-hidden p-4 sm:p-5"
    >
      <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-volt-500/[0.07] blur-2xl transition group-hover:bg-volt-500/[0.13]" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{label}</p>
          <p className="mt-2 flex items-baseline gap-1 font-display text-[1.65rem] font-bold leading-none text-white sm:text-3xl">
            {typeof value === 'number' && animate ? (
              <Counter value={value} decimals={decimals} prefix={prefix} suffix={suffix} />
            ) : (
              <>
                {prefix}
                {value}
                {suffix}
              </>
            )}
          </p>
          {hint && <p className="mt-1.5 truncate text-[11px] text-slate-500">{hint}</p>}
        </div>
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', TONES[tone])}>
          {icon}
        </span>
      </div>
      {trend && (
        <div
          className={cn(
            'mt-3 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
            trend.positive
              ? 'border-mint-400/20 bg-mint-400/[0.07] text-mint-300'
              : trend.direction === 'flat'
                ? 'border-white/10 bg-white/[0.04] text-slate-400'
                : 'border-rose-400/20 bg-rose-400/[0.07] text-rose-300',
          )}
        >
          <TrendIcon className="h-3 w-3" />
          {trend.value}
        </div>
      )}
    </motion.div>
  );
}
