import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Compass, Dumbbell, LayoutDashboard, LifeBuoy, Utensils } from 'lucide-react';
import { useFitnessAuth } from '@/context/FitnessAuthContext';
import { AppBackground } from '@/components/fitness/AppBackground';
import { Brand } from '@/components/fitness/Brand';
import { Button } from '@/components/fitness/Button';
import { StatusBadge } from '@/components/fitness/StatusBadge';

const SHORTCUTS = [
  { label: 'Dashboard', description: 'Your daily overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Planner', description: 'Build your next block', to: '/planner', icon: Dumbbell },
  { label: 'Nutrition', description: 'Log meals and water', to: '/nutrition', icon: Utensils },
];

export default function FitnessNotFoundPage() {
  const { user } = useFitnessAuth();
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-ink-950">
      <AppBackground />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <Brand />
        <Link to={user ? '/dashboard' : '/'}>
          <Button variant="ghost" size="sm" icon={<ArrowLeft className="h-3.5 w-3.5" />}>
            {user ? 'Dashboard' : 'Home'}
          </Button>
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="w-full max-w-xl text-center"
        >
          <div className="relative mx-auto mb-4 w-fit">
            <p className="select-none font-display text-[7rem] font-extrabold leading-none tracking-tighter text-white/[0.055] sm:text-[10rem]">
              404
            </p>
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-volt-400/25 bg-ink-900/80 text-volt-400 shadow-glow backdrop-blur-xl">
                <Compass className="h-7 w-7" />
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-mint-400 shadow-[0_0_10px_2px_rgba(125,253,208,0.5)]" />
              </span>
            </span>
          </div>

          <StatusBadge tone="volt">Wrong turn at the gym</StatusBadge>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            This rep doesn&apos;t exist.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
            The page you were looking for moved, was renamed, or never made it off the whiteboard. Your saved data is safe.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-2 sm:flex-row">
            <Link to={user ? '/dashboard' : '/'}>
              <Button icon={user ? <LayoutDashboard className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}>
                {user ? 'Back to dashboard' : 'Back to home'}
              </Button>
            </Link>
            <Link to={user ? '/coach' : '/login'}>
              <Button variant="secondary" icon={user ? <LifeBuoy className="h-4 w-4" /> : <Compass className="h-4 w-4" />}>
                {user ? 'Ask the coach' : 'Sign in'}
              </Button>
            </Link>
          </div>

          {user && (
            <div className="mt-10 grid gap-2 text-left sm:grid-cols-3">
              {SHORTCUTS.map((shortcut) => {
                const Icon = shortcut.icon;
                return (
                  <Link
                    key={shortcut.to}
                    to={shortcut.to}
                    className="group rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 transition hover:border-volt-400/25 hover:bg-volt-400/[0.04]"
                  >
                    <Icon className="h-4 w-4 text-slate-500 transition group-hover:text-volt-400" />
                    <p className="mt-2 text-xs font-semibold text-white">{shortcut.label}</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">{shortcut.description}</p>
                  </Link>
                );
              })}
            </div>
          )}
        </motion.div>
      </main>

      <footer className="relative z-10 pb-7 text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-600">
          FitSync · Error 404 · Route not found
        </p>
      </footer>
    </div>
  );
}
