import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Dumbbell, Eye, EyeOff, Lock, LogIn, Mail, Shield, Zap, BarChart3 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { AuroraBackground } from '@/components/ui/AuroraBackground';
import { validateLoginForm } from '@/utils/validation';
import { getErrorMessage } from '@/services/http';

const DEMO_CREDENTIALS = {
  email: 'admin@gym.com',
  password: 'Admin@123',
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const { login } = useAuth();
  const { error: toastError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateLoginForm({ email, password });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to log in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
  };

  return (
    <div className="aurora-scene flex min-h-screen items-center justify-center px-4 py-10">
      <AuroraBackground dense={false} />

      {/* floating 3D brand orb — decorative */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[8%] top-[14%] hidden animate-float-slow lg:block"
        style={{ perspective: '600px' }}
      >
        <div className="flex h-44 w-44 items-center justify-center rounded-full bg-gym/20 shadow-glow backdrop-blur-xl border border-white/10">
          <Dumbbell className="h-16 w-16 text-brand-400 animate-spin-slow" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-[12%] right-[6%] hidden animate-float-slow lg:block"
        style={{ animationDelay: '-4s' }}
      >
        <div className="h-28 w-28 rounded-full bg-cyan-500/15 shadow-glow-cyan backdrop-blur-xl border border-cyan-400/20" />
      </div>

      <div className="relative z-10 flex w-full max-w-5xl gap-0">
        {/* Brand panel — hidden on small screens */}
        <div className="relative hidden w-[44%] flex-col justify-between overflow-hidden rounded-l-3xl border border-white/10 glass-dark p-10 lg:flex">
          {/* shimmer sweep */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-25"
            style={{
              background:
                'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.12) 45%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.12) 55%, transparent 60%)',
              animation: 'shine 4.5s ease-in-out infinite',
            }}
          />
          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gym text-white shadow-glow-brand">
              <Dumbbell className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold text-gradient">GymFlow</span>
          </div>
          <div className="relative">
            <h1 className="max-w-sm font-display text-3xl font-bold leading-tight text-white">
              Run your gym. <span className="text-gradient">Track everything</span> — from one dashboard.
            </h1>
            <ul className="mt-8 space-y-4 text-sm text-white/60">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-500/20 text-brand-300">
                  <Zap className="h-3.5 w-3.5" />
                </span>
                Members, plans & payments in one place
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300">
                  <Shield className="h-3.5 w-3.5" />
                </span>
                Automatic expiry tracking with alerts
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                  <BarChart3 className="h-3.5 w-3.5" />
                </span>
                Revenue reports you can export
              </li>
            </ul>
          </div>
          <p className="relative text-[11px] font-medium text-white/30">Gym Management System · Secure admin access</p>
        </div>

        {/* Form panel — always visible */}
        <div className="flex w-full items-center justify-center rounded-3xl border border-white/15 bg-white/80 px-6 py-10 backdrop-blur-2xl shadow-card-float lg:w-[56%] lg:rounded-l-none">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gym text-white shadow-glow-brand">
                <Dumbbell className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-bold text-gradient">GymFlow</span>
            </div>

            <h2 className="font-display text-2xl font-bold text-slate-900">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500">Log in to your gym management dashboard</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
              <Input
                label="Email address"
                type="email"
                placeholder="you@gym.com"
                autoComplete="email"
                icon={<Mail className="h-4 w-4" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                autoComplete="current-password"
                icon={<Lock className="h-4 w-4" />}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="rounded p-1 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
              />

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-sm font-medium text-brand-600 hover:text-brand-700"
                >
                  Forgot password?
                </button>
              </div>

              <Button type="submit" loading={submitting} fullWidth size="lg" icon={<LogIn className="h-4 w-4" />}>
                {submitting ? 'Logging in...' : 'Log in'}
              </Button>
            </form>

            <button
              onClick={fillDemo}
              className="mt-6 w-full rounded-xl border border-dashed border-brand-200/70 bg-brand-50/40 px-4 py-3 text-center text-xs text-slate-500 transition-all hover:border-brand-400 hover:text-brand-700 hover:bg-brand-50 hover:shadow-glow"
            >
              Development demo — use <span className="font-semibold text-slate-700">admin@gym.com</span> /{' '}
              <span className="font-semibold text-slate-700">Admin@123</span>
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Forgot your password?"
        size="sm"
      >
        <p className="text-sm text-slate-600">
          Self-service password reset is not enabled in this deployment for security reasons.
          Please contact your gym system administrator to reset your password.
        </p>
        <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
          If this is a fresh development setup, the demo admin password is{' '}
          <span className="font-semibold text-slate-700">Admin@123</span> (configured via{' '}
          <code>SEED_ADMIN_PASSWORD</code>).
        </div>
      </Modal>
    </div>
  );
}