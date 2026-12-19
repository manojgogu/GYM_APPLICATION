import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Apple,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  ScanLine,
  Settings,
  Sparkles,
  TrendingUp,
  UserRound,
  X,
} from 'lucide-react';
import { useFitnessAuth } from '@/context/FitnessAuthContext';
import { useFitnessData } from '@/context/FitnessDataContext';
import { Avatar } from '@/components/fitness/Avatar';
import { Brand } from '@/components/fitness/Brand';
import { PageSkeleton } from '@/components/fitness/Skeleton';
import { AppBackground } from '@/components/fitness/AppBackground';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { cn, daysBetween, formatShortDate, startOfWeek, streakFromDates, todayISO } from '@/utils/fitness';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-[18px] w-[18px]" /> }],
  },
  {
    label: 'Coaching',
    items: [
      { to: '/planner', label: 'Workout Planner', icon: <Dumbbell className="h-[18px] w-[18px]" /> },
      { to: '/nutrition', label: 'Nutrition Coach', icon: <Apple className="h-[18px] w-[18px]" /> },
      { to: '/analyzer', label: 'Form Analyzer', icon: <ScanLine className="h-[18px] w-[18px]" /> },
      { to: '/coach', label: 'AI Coach', icon: <Sparkles className="h-[18px] w-[18px]" /> },
    ],
  },
  {
    label: 'Track',
    items: [
      { to: '/schedule', label: 'Schedule', icon: <CalendarDays className="h-[18px] w-[18px]" /> },
      { to: '/progress', label: 'Progress', icon: <TrendingUp className="h-[18px] w-[18px]" /> },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile', label: 'Fitness Profile', icon: <UserRound className="h-[18px] w-[18px]" /> },
      { to: '/settings', label: 'Settings', icon: <Settings className="h-[18px] w-[18px]" /> },
    ],
  },
];

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/planner': 'AI Workout Planner',
  '/nutrition': 'Nutrition Coach',
  '/analyzer': 'AI Form Analyzer',
  '/coach': 'AI Coach',
  '/schedule': 'Workout Schedule',
  '/progress': 'Progress Tracking',
  '/profile': 'Fitness Profile',
  '/settings': 'Settings',
  '/onboarding': 'Profile Setup',
};

const BOTTOM_NAV = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/planner', label: 'Train', icon: Dumbbell },
  { to: '/nutrition', label: 'Meals', icon: Apple },
  { to: '/progress', label: 'Stats', icon: TrendingUp },
  { to: '/coach', label: 'Coach', icon: Sparkles },
];

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  to: string;
  icon: ReactNode;
  tone: 'volt' | 'mint' | 'amber' | 'sky';
}

function useNotifications() {
  const { data } = useFitnessData();
  return useMemo<NotificationItem[]>(() => {
    if (!data) return [];
    const today = todayISO();
    const items: NotificationItem[] = [];
    const upcoming = data.plannedWorkouts.find(
      (workout) => workout.date === today && !workout.completed && !workout.title.startsWith('Rest'),
    );
    if (upcoming) {
      items.push({
        id: 'today-workout',
        title: `${upcoming.title} is ready`,
        description: `${upcoming.durationMin} min · ${upcoming.exercises.length} exercises`,
        to: '/schedule',
        icon: <Dumbbell className="h-4 w-4" />,
        tone: 'volt',
      });
    }
    const meals = data.meals.filter((meal) => meal.date === today);
    const protein = meals.reduce((sum, meal) => sum + meal.protein, 0);
    if (protein < data.targets.protein) {
      items.push({
        id: 'protein-gap',
        title: `${Math.max(0, Math.round(data.targets.protein - protein))} g protein left`,
        description: 'Log a high-protein meal or snack to hit today’s target.',
        to: '/nutrition',
        icon: <Apple className="h-4 w-4" />,
        tone: 'mint',
      });
    }
    const lastWeight = data.weightEntries[data.weightEntries.length - 1];
    if (!lastWeight || daysBetween(lastWeight.date, today) >= 6) {
      items.push({
        id: 'weigh-in',
        title: 'Weekly weigh-in due',
        description: 'Log your weight to keep trend insights accurate.',
        to: '/progress',
        icon: <TrendingUp className="h-4 w-4" />,
        tone: 'amber',
      });
    }
    items.push({
      id: 'weekly-report',
      title: 'Weekly performance report',
      description: 'Your training summary is ready to review.',
      to: '/progress',
      icon: <Flame className="h-4 w-4" />,
      tone: 'sky',
    });
    return items;
  }, [data]);
}

function SidebarContent({
  collapsed,
  onToggle,
  onNavigate,
  mobile = false,
}: {
  collapsed: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
  mobile?: boolean;
}) {
  const { user, logout, isDemo } = useFitnessAuth();
  const { data } = useFitnessData();
  const navigate = useNavigate();
  const weekStart = startOfWeek(todayISO());
  const weeklyDone = data
    ? data.workoutLogs.filter((log) => log.date >= weekStart && log.date <= todayISO()).length
    : 0;
  const weeklyTarget = data?.profile.weeklyGoal ?? 4;
  const streak = data ? streakFromDates(data.workoutLogs.map((log) => log.date)) : 0;
  const weekPercent = Math.min(100, Math.round((weeklyDone / Math.max(1, weeklyTarget)) * 100));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex h-full flex-col bg-ink-900/80 backdrop-blur-2xl">
      <div className={cn('flex h-[72px] items-center border-b border-white/[0.06]', collapsed ? 'justify-center px-3' : 'justify-between px-5')}>
        <Brand compact={collapsed} to="/dashboard" />
        {!collapsed && !mobile && (
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
            {isDemo ? 'Demo' : 'Local'}
          </span>
        )}
      </div>

      <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {NAV_GROUPS.map((group, groupIndex) => (
          <div key={group.label} className={groupIndex > 0 ? 'mt-5' : ''}>
            {!collapsed && (
              <p className="mb-1.5 px-3 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-600">{group.label}</p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center rounded-xl py-2.5 text-[13px] font-medium transition-all duration-200',
                      collapsed ? 'justify-center px-0' : 'gap-3 px-3',
                      isActive
                        ? 'bg-volt-400/[0.09] text-volt-300'
                        : 'text-slate-400 hover:bg-white/[0.045] hover:text-white',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId={`nav-active-${mobile ? 'mobile' : 'desktop'}`}
                          className="absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-full bg-volt-400 shadow-[0_0_10px_2px_rgba(182,255,59,0.45)]"
                          transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                        />
                      )}
                      <span className={cn('transition-colors', isActive ? 'text-volt-400' : 'text-slate-500 group-hover:text-slate-300')}>
                        {item.icon}
                      </span>
                      {!collapsed && <span className="truncate">{item.label}</span>}
                      {!collapsed && isActive && <span className="ml-auto h-1 w-1 rounded-full bg-volt-400" />}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        {!collapsed ? (
          <button
            onClick={() => {
              onNavigate?.();
              navigate('/progress');
            }}
            className="mb-3 w-full rounded-2xl border border-volt-400/15 bg-volt-400/[0.05] p-3.5 text-left transition hover:border-volt-400/30 hover:bg-volt-400/[0.08]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Weekly goal</span>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                <Flame className="h-3.5 w-3.5" /> {streak}
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-display text-xl font-bold text-white">{weeklyDone}</span>
              <span className="text-xs text-slate-500">/ {weeklyTarget} sessions</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
              <div className="h-full rounded-full bg-volt-gradient" style={{ width: `${weekPercent}%` }} />
            </div>
          </button>
        ) : (
          <button
            onClick={() => navigate('/progress')}
            className="mb-3 flex w-full flex-col items-center rounded-xl border border-white/[0.07] bg-white/[0.03] py-2 text-amber-300"
            title={`${streak} day streak`}
          >
            <Flame className="h-4 w-4" />
            <span className="mt-0.5 text-[10px] font-bold">{streak}</span>
          </button>
        )}

        <div className={cn('flex items-center rounded-xl border border-white/[0.06] bg-white/[0.025] p-2', collapsed ? 'justify-center' : 'gap-2.5')}>
          <Avatar name={user?.name ?? 'FitSync'} size="sm" online />
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
                <p className="truncate text-[10px] text-slate-500">{isDemo ? 'Demo workspace' : 'Member'}</p>
              </div>
              <button
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {onToggle && (
        <button
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-[88px] hidden h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-ink-800 text-slate-400 shadow-panel transition hover:border-volt-400/40 hover:text-volt-400 lg:flex"
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      )}
    </div>
  );
}

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const notifications = useNotifications();
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const unread = notifications.filter((item) => !readIds.includes(item.id)).length;

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((current) => !current)}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-slate-400 transition hover:border-white/15 hover:text-white"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-volt-400 px-1 text-[9px] font-extrabold text-ink-950 shadow-glow-sm">
            {unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-ink-850/98 shadow-panel backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-white">Notifications</p>
                <p className="text-[10px] text-slate-500">{unread} unread · local demo</p>
              </div>
              <button
                onClick={() => setReadIds(notifications.map((item) => item.id))}
                className="text-[11px] font-semibold text-volt-400 transition hover:text-volt-300"
              >
                Mark all read
              </button>
            </div>
            <div className="max-h-[22rem] overflow-y-auto p-1.5 scrollbar-thin">
              {notifications.map((item) => {
                const isRead = readIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setReadIds((current) => [...new Set([...current, item.id])]);
                      setOpen(false);
                      navigate(item.to);
                    }}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-xl p-3 text-left transition hover:bg-white/[0.05]',
                      !isRead && 'bg-white/[0.025]',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                        item.tone === 'volt' && 'border-volt-400/20 bg-volt-400/10 text-volt-300',
                        item.tone === 'mint' && 'border-mint-400/20 bg-mint-400/10 text-mint-300',
                        item.tone === 'amber' && 'border-amber-400/20 bg-amber-400/10 text-amber-300',
                        item.tone === 'sky' && 'border-sky-400/20 bg-sky-400/10 text-sky-300',
                      )}
                    >
                      {item.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn('block text-xs font-semibold', isRead ? 'text-slate-400' : 'text-white')}>
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500">{item.description}</span>
                    </span>
                    {!isRead && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-volt-400" />}
                  </button>
                );
              })}
              {notifications.length === 0 && (
                <p className="px-4 py-8 text-center text-xs text-slate-500">You're all caught up.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProfileMenu() {
  const { user, logout, isDemo } = useFitnessAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label="Open account menu"
        className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.03] py-1.5 pl-1.5 pr-2.5 transition hover:border-white/15 hover:bg-white/[0.05]"
      >
        <Avatar name={user?.name ?? 'FitSync'} size="sm" />
        <span className="hidden text-left sm:block">
          <span className="block max-w-[120px] truncate text-xs font-semibold text-white">{user?.name}</span>
          <span className="block text-[9px] uppercase tracking-[0.12em] text-slate-500">{isDemo ? 'Demo member' : 'Member'}</span>
        </span>
        <ChevronDown className={cn('h-3.5 w-3.5 text-slate-500 transition', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-white/10 bg-ink-850/98 shadow-panel backdrop-blur-2xl"
          >
            <div className="border-b border-white/[0.06] px-4 py-3.5">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
              <div className="mt-2">
                <StatusBadge tone={isDemo ? 'volt' : 'slate'} dot>
                  {isDemo ? 'Demo account' : 'Local account'}
                </StatusBadge>
              </div>
            </div>
            <div className="p-1.5">
              <button onClick={() => go('/profile')} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-300 transition hover:bg-white/[0.06] hover:text-white">
                <UserRound className="h-4 w-4 text-slate-500" /> Fitness profile
              </button>
              <button onClick={() => go('/settings')} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-300 transition hover:bg-white/[0.06] hover:text-white">
                <Settings className="h-4 w-4 text-slate-500" /> Settings
              </button>
              <div className="my-1 h-px bg-white/[0.06]" />
              <button
                onClick={() => {
                  setOpen(false);
                  logout();
                  navigate('/');
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-rose-300 transition hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FitnessLayout() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('fitsync_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data, loading } = useFitnessData();
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    try {
      localStorage.setItem('fitsync_sidebar_collapsed', collapsed ? '1' : '0');
    } catch {
      // Ignore storage failures.
    }
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const pageTitle = PAGE_TITLES[location.pathname] ?? 'FitSync';

  return (
    <div className="relative min-h-screen">
      <AppBackground />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 hidden border-r border-white/[0.06] transition-[width] duration-300 lg:block',
          collapsed ? 'w-[84px]' : 'w-[268px]',
        )}
      >
        <SidebarContent collapsed={collapsed} onToggle={() => setCollapsed((current) => !current)} />
      </aside>

      <div
        className={cn(
          'relative z-10 min-h-screen transition-[padding] duration-300',
          collapsed ? 'lg:pl-[84px]' : 'lg:pl-[268px]',
        )}
      >
        <header className="sticky top-0 z-30 border-b border-white/[0.05] bg-ink-950/70 backdrop-blur-xl">
          <div className="flex h-[72px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-slate-300 transition hover:text-white lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="lg:hidden">
                <Brand to="/dashboard" />
              </div>
              <div className="hidden min-w-0 lg:block">
                <p className="truncate text-sm font-semibold text-white">{pageTitle}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                  <span className="h-1 w-1 rounded-full bg-mint-400" />
                  Local demo data · saved in this browser
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <span className="hidden rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 text-[11px] font-medium text-slate-400 xl:block">
                {formatShortDate(todayISO())}
              </span>
              <NotificationBell />
              <div className="hidden h-6 w-px bg-white/[0.07] sm:block" />
              <ProfileMenu />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-12">
          {loading || !data ? (
            <PageSkeleton />
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={location.pathname}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-ink-900/90 backdrop-blur-2xl lg:hidden">
        <nav className="mx-auto flex max-w-md items-center justify-around px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5" aria-label="Mobile navigation">
          {BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex min-w-[3.5rem] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[9px] font-semibold transition-colors',
                    isActive ? 'text-volt-400' : 'text-slate-500 hover:text-slate-300',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={cn('rounded-lg p-1.5 transition', isActive && 'bg-volt-400/10')}>
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    {item.label}
                  </>
                )}
              </NavLink>
            );
          })}
          <button
            onClick={() => setMobileOpen(true)}
            className="flex min-w-[3.5rem] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[9px] font-semibold text-slate-500 transition-colors hover:text-slate-300"
          >
            <span className="rounded-lg p-1.5">
              <Menu className="h-[18px] w-[18px]" />
            </span>
            More
          </button>
        </nav>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              className="relative h-full w-[286px] max-w-[86vw] border-r border-white/10 shadow-panel"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-5 z-10 rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent collapsed={false} onNavigate={() => setMobileOpen(false)} mobile />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
