import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/format';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-gym text-white shadow-glow hover:shadow-glow-brand focus-visible:ring-brand-300 disabled:bg-brand-300/60 disabled:shadow-none',
  secondary:
    'bg-white/75 text-slate-700 border border-slate-200/80 backdrop-blur hover:bg-white hover:border-slate-300 hover:shadow-card focus-visible:ring-slate-200',
  danger:
    'bg-red-600 text-white hover:bg-red-500 shadow-[0_0_20px_-6px_rgb(239_68_68/0.7)] hover:shadow-[0_0_26px_-6px_rgb(239_68_68/0.9)] focus-visible:ring-red-300 disabled:bg-red-300/60 disabled:shadow-none',
  ghost: 'text-slate-600 hover:bg-white/70 hover:text-slate-900 focus-visible:ring-slate-200',
  outline:
    'border border-brand-300/70 bg-brand-50/40 text-brand-700 backdrop-blur hover:bg-brand-50 hover:shadow-glow focus-visible:ring-brand-100',
};

const sizeClasses: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'primary', size = 'md', loading, icon, fullWidth, children, disabled, ...props },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-300',
          'focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed',
          variantClasses[variant],
          sizeClasses[size],
          !disabled && !loading && 'raise-3d',
          variant === 'primary' && 'shine-sweep',
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';