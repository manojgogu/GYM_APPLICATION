import type { ReactNode } from 'react';
import { cn } from '@/utils/fitness';

type Tone = 'volt' | 'mint' | 'amber' | 'rose' | 'slate' | 'sky';

const TONES: Record<Tone, string> = {
  volt: 'border-volt-400/25 bg-volt-400/[0.08] text-volt-300',
  mint: 'border-mint-400/25 bg-mint-400/[0.08] text-mint-300',
  amber: 'border-amber-400/25 bg-amber-400/[0.08] text-amber-300',
  rose: 'border-rose-400/25 bg-rose-400/[0.08] text-rose-300',
  slate: 'border-white/10 bg-white/[0.04] text-slate-400',
  sky: 'border-sky-400/25 bg-sky-400/[0.08] text-sky-300',
};

export function StatusBadge({
  tone = 'slate',
  icon,
  children,
  className,
  dot = false,
}: {
  tone?: Tone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em]',
        TONES[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {icon}
      {children}
    </span>
  );
}
