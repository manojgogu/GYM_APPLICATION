import { Dumbbell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/fitness';

export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'h-9 w-9 rounded-xl',
    md: 'h-10 w-10 rounded-2xl',
    lg: 'h-12 w-12 rounded-2xl',
  };
  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center bg-volt-gradient text-ink-950 shadow-glow',
        sizes[size],
      )}
    >
      <Dumbbell className={size === 'sm' ? 'h-4.5 w-4.5' : 'h-5 w-5'} strokeWidth={2.6} />
      <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-mint-300 shadow-[0_0_8px_2px_rgba(125,253,208,0.8)]" />
    </div>
  );
}

export function Brand({ compact = false, to = '/' }: { compact?: boolean; to?: string }) {
  return (
    <Link to={to} className="group flex items-center gap-3" aria-label="FitSync home">
      <BrandMark />
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-[1.35rem] font-extrabold tracking-tight text-white">
            Fit<span className="text-volt-400">Sync</span>
          </span>
          <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.32em] text-slate-500 transition group-hover:text-volt-400/80">
            AI Coach
          </span>
        </span>
      )}
    </Link>
  );
}
