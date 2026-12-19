import { useId, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/fitness';

const TONES = {
  volt: { from: '#b6ff3b', to: '#3ff0b3', glow: 'rgba(182,255,59,0.4)' },
  mint: { from: '#3ff0b3', to: '#12d996', glow: 'rgba(63,240,179,0.35)' },
  sky: { from: '#7dd3fc', to: '#3b82f6', glow: 'rgba(56,189,248,0.3)' },
  rose: { from: '#fda4af', to: '#f43f5e', glow: 'rgba(244,63,94,0.3)' },
  amber: { from: '#fde68a', to: '#f59e0b', glow: 'rgba(245,158,11,0.3)' },
};

interface ProgressRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  tone?: keyof typeof TONES;
  children?: ReactNode;
  label?: string;
  sublabel?: string;
  className?: string;
  trackOpacity?: number;
}

export function ProgressRing({
  value,
  size = 168,
  strokeWidth = 10,
  tone = 'volt',
  children,
  label,
  sublabel,
  className,
  trackOpacity = 0.08,
}: ProgressRingProps) {
  const reduceMotion = useReducedMotion();
  const rawId = useId();
  const gradientId = `ring-${rawId.replace(/[:]/g, '')}`;
  const safeValue = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeValue / 100) * circumference;
  const colors = TONES[tone];

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.from} />
            <stop offset="100%" stopColor={colors.to} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="white"
          strokeOpacity={trackOpacity}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={reduceMotion ? { duration: 0 } : { duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
          style={{ filter: `drop-shadow(0 0 7px ${colors.glow})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children ?? (
          <>
            <span className="font-display text-2xl font-bold text-white">{Math.round(safeValue)}%</span>
            {label && <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</span>}
            {sublabel && <span className="mt-1 text-xs text-slate-400">{sublabel}</span>}
          </>
        )}
      </div>
    </div>
  );
}
