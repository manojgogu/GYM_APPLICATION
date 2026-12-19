import { cn, initials } from '@/utils/fitness';

export function Avatar({
  name,
  size = 'md',
  className,
  online,
}: {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  online?: boolean;
}) {
  const sizes = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-lg',
  };
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn(
          'flex items-center justify-center rounded-full bg-volt-gradient font-display font-extrabold text-ink-950 shadow-glow-sm ring-2 ring-ink-900',
          sizes[size],
        )}
      >
        {initials(name || 'FitSync')}
      </span>
      {online && (
        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-ink-900 bg-mint-400" />
      )}
    </span>
  );
}
