import { useEffect, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Dumbbell } from 'lucide-react';
import { useFitnessAuth } from '@/context/FitnessAuthContext';
import { Brand } from '@/components/fitness/Brand';
import { AppBackground } from '@/components/fitness/AppBackground';

export function BootScreen() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950">
      <AppBackground />
      <div className="relative z-10 flex flex-col items-center gap-5">
        <Brand />
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-volt-400/20 bg-volt-400/[0.06]">
          <span className="absolute inset-0 animate-ping rounded-2xl border border-volt-400/20" />
          <Dumbbell className="h-6 w-6 animate-pulse text-volt-400" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-white">Syncing your training data</p>
          <p className="mt-1 text-[11px] text-slate-500">Restoring your local coaching workspace…</p>
        </div>
      </div>
    </div>
  );
}

export function FitnessProtectedRoute({ children }: { children?: ReactNode }) {
  const { user, loading } = useFitnessAuth();
  const location = useLocation();

  if (loading) return <BootScreen />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children ?? <Outlet />}</>;
}

export function PublicOnlyRoute({ children }: { children?: ReactNode }) {
  const { user, loading } = useFitnessAuth();

  if (loading) return <BootScreen />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children ?? <Outlet />}</>;
}

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}
