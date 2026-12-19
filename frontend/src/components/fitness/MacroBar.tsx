import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn, pct } from '@/utils/fitness';

const COLORS = {
  volt: 'from-volt-400 to-mint-400',
  mint: 'from-mint-400 to-emerald-500',
  sky: 'from-sky-400 to-blue-500',
  amber: 'from-amber-300 to-orange-500',
  rose: 'from-rose-400 to-pink-500',
};

export function MacroBar({
  label,
  value,
  target,
  unit = 'g',
  color = 'volt',
  icon,
  className,
}: {
  label: string;
  value: number;
  target: number;
  unit?: string;
  color?: keyof typeof COLORS;
  icon?: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const percent = pct(value, target);
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
          {icon}
          {label}
        </span>
        <span className="text-[11px] tabular-nums text-slate-500">
          <span className="font-semibold text-slate-200">{Math.round(value)}</span> / {Math.round(target)} {unit}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={reduceMotion ? { duration: 0 } : { duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className={cn('h-full rounded-full bg-gradient-to-r', COLORS[color])}
        />
      </div>
    </div>
  );
}
