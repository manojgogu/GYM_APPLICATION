import { type ReactNode } from 'react';
import { cn } from '@/utils/format';

interface CardProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  noPadding?: boolean;
}

export function Card({ title, subtitle, actions, children, className, bodyClassName, noPadding }: CardProps) {
  return (
    <section
      className={cn(
        'animate-fade-up rounded-xl border border-slate-200/60 bg-white/75 shadow-card backdrop-blur-xl',
        'raise-3d',
        className,
      )}
      style={{ animationDelay: '0.05s' }}
    >
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-slate-200/60 px-5 py-4">
          <div>
            {title && (
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800">{title}</h3>
            )}
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn(!noPadding && 'px-5 pb-5', bodyClassName)}>{children}</div>
    </section>
  );
}