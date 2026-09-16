import { Link, useLocation } from 'react-router-dom';
import { Home, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AuroraBackground } from '@/components/ui/AuroraBackground';

export default function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <div className="aurora-scene relative flex min-h-screen items-center justify-center px-4">
      <AuroraBackground dense={false} />
      <div className="relative z-10 w-full max-w-md text-center">
        <div
          aria-hidden="true"
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gym text-white shadow-glow-brand animate-float"
        >
          <SearchX className="h-10 w-10" />
        </div>
        <h1 className="mt-6 font-display text-6xl font-extrabold text-gradient">404</h1>
        <h2 className="mt-2 font-display text-2xl font-bold text-white">Page not found</h2>
        <p className="mt-3 text-sm text-white/50">
          We couldn't find{' '}
          <code className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-xs text-brand-300">{pathname}</code>.
          It may have been moved or deleted.
        </p>
        <Link to="/" className="mt-8 inline-flex">
          <Button icon={<Home className="h-4 w-4" />}>Back to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}