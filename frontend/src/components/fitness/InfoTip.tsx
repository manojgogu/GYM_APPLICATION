import { HelpCircle } from 'lucide-react';
import { cn } from '@/utils/fitness';

export function InfoTip({ content, className }: { content: string; className?: string }) {
  return (
    <span className={cn('group relative inline-flex align-middle', className)}>
      <button
        type="button"
        aria-label={`More info: ${content}`}
        className="flex h-4 w-4 items-center justify-center rounded-full text-slate-500 transition hover:text-volt-400 focus-visible:text-volt-400"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-56 -translate-x-1/2 rounded-xl border border-white/10 bg-ink-700 px-3 py-2 text-left text-[11px] font-normal leading-relaxed text-slate-300 opacity-0 shadow-panel transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {content}
      </span>
    </span>
  );
}
