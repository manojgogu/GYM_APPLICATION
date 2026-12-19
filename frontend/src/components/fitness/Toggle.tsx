import { motion } from 'framer-motion';
import { cn } from '@/utils/fitness';

export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-volt-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 disabled:opacity-40',
        checked ? 'border-volt-400/50 bg-volt-400/90' : 'border-white/10 bg-white/10',
      )}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={cn(
          'block h-4.5 w-4.5 rounded-full shadow-sm',
          checked ? 'ml-[1.45rem] bg-ink-950' : 'ml-[3px] bg-slate-300',
        )}
      />
    </button>
  );
}
