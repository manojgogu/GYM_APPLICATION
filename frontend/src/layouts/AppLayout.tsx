import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  ChevronDown,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Settings as SettingsIcon,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { dashboardApi } from '@/services/api';
import { Avatar } from '@/components/ui/Avatar';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { AuroraBackground } from '@/components/ui/AuroraBackground';
import { cn, formatDateTime } from '@/utils/format';
import type { AppNotification } from '@/types';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: <LayoutDashboard className="h-[18px] w-[18px]" />, end: true },
  { to: '/members', label: 'Members', icon: <Users className="h-[18px] w-[18px]" /> },
  { to: '/plans', label: 'Plans', icon: <Receipt className="h-[18px] w-[18px]" /> },
  { to: '/memberships', label: 'Memberships', icon: <CreditCard className="h-[18px] w-[18px]" /> },
  { to: '/payments', label: 'Payments', icon: <BarChart3 className="h-[18px] w-[18px]" /> },
  { to: '/reports', label: 'Reports', icon: <Dumbbell className="h-[18px] w-[18px]" /> },
  { to: '/settings', label: 'Settings', icon: <SettingsIcon className="h-[18px] w-[18px]" /> },
];

function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gym text-white shadow-glow-brand">
        <Dumbbell className="h-[22px] w-[22px]" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_2px_rgb(34_211_238/0.9)] animate-pulse-glow" />
      </div>
      <div className="leading-tight">
        <p className="font-display text-sm font-bold text-gradient">GymFlow</p>
        <p className="text-[10px] uppercase tracking-wider text-white/40">Management Suite</p>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-full flex-col glass-dark">
      <div className="border-b border-white/8 px-5 py-5">
        <BrandMark />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-dark" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-300',
                isActive
                  ? 'bg-gym/90 text-white shadow-glow'
                  : 'text-white/60 hover:bg-white/[0.07] hover:text-white',
              )
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/8 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.06] px-3 py-2.5">
          <Avatar name={user?.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-[10px] text-white/45">{user?.gymName}</p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg p-2 text-white/40 hover:bg-white/[0.08] hover:text-red-400 transition-colors"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function NotificationsBell() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);

  const loadUnread = () => {
    dashboardApi.unreadNotifications().then(setUnread).catch(() => {});
  };

  useEffect(() => {
    loadUnread();
    const interval = window.setInterval(loadUnread, 120_000);
    return () => window.clearInterval(interval);
  }, []);

  const loadNotifications = () => {
    dashboardApi.notifications().then(setNotifications).catch(() => {});
  };

  const markAllRead = async () => {
    await dashboardApi.markAllNotificationsRead();
    setUnread(0);
    setNotifications((items) => items.map((n) => ({ ...n, read: true })));
  };

  return (
    <Dropdown
      align="right"
      className="w-80"
      trigger={
        <button
          type="button"
          className="relative rounded-xl p-2 text-slate-500 hover:bg-white/70 hover:text-slate-700 transition-colors"
          onClick={loadNotifications}
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-glow">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>
      }
    >
      {(close) => (
        <div>
          <div className="mb-1 flex items-center justify-between px-2 py-1">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Notifications</p>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs font-medium text-brand-600 hover:text-brand-700">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {notifications.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-slate-500">No notifications yet</p>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={close}
                  className={cn(
                    'block w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-slate-50',
                    !n.read && 'bg-brand-50/70',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                    <span className="shrink-0 text-[10px] text-slate-400">
                      {formatDateTime(n.createdAt, '')}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </Dropdown>
  );
}

function Header({ onOpenMobileNav, title }: { onOpenMobileNav: () => void; title: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/60 bg-white/60 px-4 backdrop-blur-2xl sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileNav}
          className="rounded-xl p-2 text-slate-500 hover:bg-white/80 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="font-display text-base font-bold text-slate-900 sm:text-lg">{title}</h1>
      </div>

      <div className="flex items-center gap-1.5">
        <NotificationsBell />
        <Dropdown
          trigger={
            <button className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-white/70 transition-colors">
              <Avatar name={user?.name} />
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>
          }
        >
          {(close) => (
            <>
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <div className="pt-1.5">
                <DropdownItem onClick={() => { close(); navigate('/settings'); }}>
                  <SettingsIcon className="h-4 w-4" /> Settings
                </DropdownItem>
                <DropdownItem onClick={() => { close(); handleLogout(); }} danger>
                  <LogOut className="h-4 w-4" /> Logout
                </DropdownItem>
              </div>
            </>
          )}
        </Dropdown>
      </div>
    </header>
  );
}

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/members': 'Members',
  '/plans': 'Membership Plans',
  '/memberships': 'Memberships',
  '/payments': 'Payments',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

export function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onLogout = () => navigate('/login', { replace: true });
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, [navigate]);

  const title = PAGE_TITLES[location.pathname] ?? 'Gym Management';

  return (
    <div className="flex min-h-screen aurora-scene">
      <AuroraBackground />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/[0.07] lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-night-950/70 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-72">
            <button
              onClick={() => setMobileNavOpen(false)}
              className="absolute -right-10 top-4 rounded-full bg-white/90 p-2 text-slate-600 shadow-lg backdrop-blur"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMobileNavOpen(false)} />
          </div>
        </div>
      )}

      <div className="relative z-10 flex w-full flex-col lg:pl-64">
        <Header onOpenMobileNav={() => setMobileNavOpen(true)} title={title} />
        <main className="relative flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}