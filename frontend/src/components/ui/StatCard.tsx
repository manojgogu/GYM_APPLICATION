import { type ReactNode } from 'react';
import { cn } from '@/utils/format';
import { Tilt } from './Tilt';

interface StatCardProps {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  tone?: 'default' | 'green' | 'amber' | 'red' | 'blue';
  onClick?: () => void;
}

const iconTones = {
  default: 'bg-gym text-white shadow-glow',
  green: 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-[0_0_20px_-6px_rgb(16_185_129/0.8)]',
  amber: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-[0_0_20px_-6px_rgb(245_158_11/0.8)]',
  red: 'bg-gradient-to-br from-rose-400 to-red-500 text-white shadow-[0_0_20px_-6px_rgb(244_63_94/0.8)]',
  blue: 'bg-gradient-to-br from-brand-400 to-indigo-500 text-white shadow-[0_0_20px_-6px_rgb(63_110_240/0.8)]',
};

export function StatCard({ label, value, sub, icon, tone = 'default', onClick }: StatCardProps) {
  const content = (
    <div
      onClick={onClick}
      className={cn(
        'glass card3d h-full rounded-xl border border-slate-200/60 p-4',
        onClick && 'cursor-pointer',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
        </div>
        {icon && (
          <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', iconTones[tone])}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <Tilt max={8} className="h-full rounded-xl">
      {content}
    </Tilt>
  );
}