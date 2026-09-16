import { type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...', className }: {
  label?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 py-10 ${className ?? ''}`}>
      <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}

export function InlineSpinner({ className }: { className?: string }) {
  return <Loader2 className={`h-4 w-4 animate-spin ${className ?? ''}`} />;
}

export function PageLoader({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-center py-16">{children}</div>;
}