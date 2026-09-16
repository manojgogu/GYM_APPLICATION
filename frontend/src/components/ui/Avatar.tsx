import { initials, cn } from '@/utils/format';

export function Avatar({ name, size = 'md', className }: {
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizes = {
    sm: 'h-7 w-7 text-[11px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
  };
  return (
    <span
      className={cn(
        'flex items-center justify-center rounded-full bg-gym font-semibold text-white shadow-glow ring-2 ring-white/40',
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}