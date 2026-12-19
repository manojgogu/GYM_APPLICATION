import { useReducedMotion, motion, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/utils/fitness';

interface GlassCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  hover?: boolean;
  glow?: boolean;
  padded?: boolean;
  className?: string;
}

export function GlassCard({
  children,
  hover = false,
  glow = false,
  padded = true,
  className,
  ...props
}: GlassCardProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      whileHover={
        hover && !reduceMotion
          ? { y: -4, transition: { type: 'spring', stiffness: 300, damping: 24 } }
          : undefined
      }
      className={cn(
        'glass-card',
        hover && 'glass-card-hover',
        glow && 'glow-border',
        padded && 'p-5 sm:p-6',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function CardHeader({
  title,
  description,
  icon,
  action,
  className,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="flex items-start gap-3">
        {icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-volt-400/15 bg-volt-400/[0.08] text-volt-400">
            {icon}
          </span>
        )}
        <div>
          <h3 className="text-[15px] font-semibold text-white">{title}</h3>
          {description && <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{description}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
