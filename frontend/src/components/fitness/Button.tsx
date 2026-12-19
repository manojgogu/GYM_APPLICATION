import { forwardRef, type ReactNode } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/fitness';

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
type Size = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
  children?: ReactNode;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-volt-400 text-ink-950 shadow-glow hover:bg-volt-300 hover:shadow-glow-lg disabled:bg-volt-700 disabled:text-ink-950/60 disabled:shadow-none',
  secondary:
    'border border-white/10 bg-white/[0.055] text-white backdrop-blur hover:border-white/20 hover:bg-white/[0.09] disabled:opacity-50',
  ghost: 'text-slate-300 hover:bg-white/[0.07] hover:text-white disabled:opacity-40',
  outline:
    'border border-volt-400/35 bg-volt-400/[0.06] text-volt-300 hover:border-volt-400/60 hover:bg-volt-400/10 disabled:opacity-40',
  danger:
    'border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 disabled:opacity-40',
};

const SIZES: Record<Size, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-12 gap-2.5 rounded-xl px-6 text-[15px]',
  icon: 'h-10 w-10 rounded-xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading,
      icon,
      iconRight,
      fullWidth,
      children,
      disabled,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const reduceMotion = useReducedMotion();
    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        whileHover={!disabled && !loading && !reduceMotion ? { y: -1.5 } : undefined}
        whileTap={!disabled && !loading && !reduceMotion ? { scale: 0.975 } : undefined}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        className={cn(
          'inline-flex select-none items-center justify-center font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-volt-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 disabled:cursor-not-allowed',
          VARIANTS[variant],
          SIZES[size],
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
        {children}
        {!loading && iconRight}
      </motion.button>
    );
  },
);

Button.displayName = 'Button';
