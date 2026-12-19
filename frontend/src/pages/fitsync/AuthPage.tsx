import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useFitnessAuth } from '@/context/FitnessAuthContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { Brand } from '@/components/fitness/Brand';
import { Button } from '@/components/fitness/Button';
import { Input } from '@/components/fitness/Field';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/services/demoData';
import { IMAGES } from '@/services/media';
import { cn } from '@/utils/fitness';

interface AuthPageProps {
  mode: 'login' | 'signup';
}

interface Errors {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
}

function passwordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export default function AuthPage({ mode }: AuthPageProps) {
  const isSignup = mode === 'signup';
  const { login, signup } = useFitnessAuth();
  const toast = useFitnessToast();
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const [name, setName] = useState('');
  const [email, setEmail] = useState(isSignup ? '' : DEMO_EMAIL);
  const [password, setPassword] = useState(isSignup ? '' : DEMO_PASSWORD);
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/dashboard';
  const strength = passwordStrength(password);

  useEffect(() => {
    setErrors({});
    setFormError(null);
    if (!isSignup) {
      setEmail(DEMO_EMAIL);
      setPassword(DEMO_PASSWORD);
    }
  }, [isSignup]);

  const validate = (): Errors => {
    const next: Errors = {};
    if (isSignup && name.trim().length < 2) next.name = 'Enter your full name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address.';
    if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (isSignup && confirm !== password) next.confirm = 'Passwords do not match.';
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      if (isSignup) {
        await signup(name, email, password);
        toast.success('Account created. Let’s set up your fitness profile.');
        navigate('/onboarding', { replace: true });
      } else {
        await login(email, password);
        toast.success('Welcome back. Your coaching data is ready.');
        navigate(from, { replace: true });
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setFormError(null);
    setDemoLoading(true);
    try {
      await login(DEMO_EMAIL, DEMO_PASSWORD);
      toast.success('Demo workspace loaded with sample coaching data.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not open the demo account.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-950">
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 bg-app-radial" />
        <div className="absolute inset-0 grid-lines opacity-40" />
        <div className="orb -right-32 top-[-10rem] h-[30rem] w-[30rem] bg-volt-600/15 animate-breathe" />
      </div>

      <div className="relative z-10 grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
        <div className="relative hidden overflow-hidden border-r border-white/[0.06] lg:block">
          <img src={IMAGES.auth} alt="Athlete training in a gym" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/40 to-transparent" />
          <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
            <Brand />
            <div>
              <StatusBadge tone="volt" icon={<Sparkles className="h-3 w-3" />}>
                Adaptive coaching, every day
              </StatusBadge>
              <h2 className="mt-5 max-w-lg font-display text-4xl font-bold leading-[1.08] text-white xl:text-5xl">
                Consistency feels easier when the plan <span className="text-gradient">works with you.</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300/80">
                Personalized training, nutrition targets and progress insights — one connected system built around your real life.
              </p>

              <div className="mt-8 grid max-w-md grid-cols-3 gap-2">
                {[
                  { value: '12k+', label: 'athletes' },
                  { value: '96%', label: 'adherence' },
                  { value: '4.9', label: 'rating' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-white/10 bg-ink-950/45 p-3 backdrop-blur-xl">
                    <p className="font-display text-xl font-bold text-white">{stat.value}</p>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-slate-400">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-ink-950/45 p-4 backdrop-blur-xl">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-volt-400/15 text-volt-300">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">Local-first demo</p>
                  <p className="text-[11px] text-slate-400">Your data stays in this browser. No video is uploaded.</p>
                </div>
              </div>
            </div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">FitSync · Train smart · Eat well · Sync progress</p>
          </div>
        </div>

        <div className="relative flex items-center justify-center px-4 py-8 sm:px-8">
          <div className="absolute left-4 top-5 lg:hidden">
            <Brand />
          </div>
          <Link
            to="/"
            className="absolute right-4 top-5 flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-medium text-slate-500 transition hover:bg-white/[0.05] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[430px] pt-14 lg:pt-0"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-volt-400">
                {isSignup ? 'Start your sync' : 'Welcome back'}
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold text-white">
                {isSignup ? 'Create your FitSync account' : 'Log in to FitSync'}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {isSignup
                  ? 'Build a profile, get your first adaptive plan and start tracking in minutes.'
                  : 'Pick up your plan, meals and progress exactly where you left off.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
              {isSignup && (
                <Input
                  label="Full name"
                  placeholder="Alex Carter"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setErrors((current) => ({ ...current, name: undefined }));
                  }}
                  error={errors.name}
                  icon={<User className="h-4 w-4" />}
                  autoComplete="name"
                  required
                />
              )}

              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((current) => ({ ...current, email: undefined }));
                }}
                error={errors.email}
                icon={<Mail className="h-4 w-4" />}
                autoComplete="email"
                required
              />

              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setErrors((current) => ({ ...current, password: undefined }));
                }}
                error={errors.password}
                icon={<Lock className="h-4 w-4" />}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="mr-1.5 rounded-lg p-1.5 text-slate-500 transition hover:bg-white/10 hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                required
              />

              {isSignup && (
                <div>
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((index) => (
                      <span
                        key={index}
                        className={cn(
                          'h-1 flex-1 rounded-full transition-colors',
                          index < strength
                            ? strength === 1
                              ? 'bg-rose-400'
                              : strength === 2
                                ? 'bg-amber-400'
                                : 'bg-volt-400'
                            : 'bg-white/[0.08]',
                        )}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-[10px] text-slate-500">
                    Strength: <span className="text-slate-300">{['Weak', 'Fair', 'Good', 'Strong'][strength]}</span> · use 8+ characters with a number
                  </p>
                </div>
              )}

              {isSignup && (
                <Input
                  label="Confirm password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  value={confirm}
                  onChange={(event) => {
                    setConfirm(event.target.value);
                    setErrors((current) => ({ ...current, confirm: undefined }));
                  }}
                  error={errors.confirm}
                  icon={<Lock className="h-4 w-4" />}
                  autoComplete="new-password"
                  required
                />
              )}

              {formError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="rounded-xl border border-rose-500/25 bg-rose-500/[0.07] px-3.5 py-2.5 text-xs text-rose-300"
                >
                  {formError}
                </motion.p>
              )}

              <Button type="submit" fullWidth size="lg" loading={submitting} iconRight={!submitting ? <ArrowRight className="h-4 w-4" /> : undefined}>
                {isSignup ? 'Create account' : 'Log in'}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/[0.07]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-600">Or explore first</span>
              <div className="h-px flex-1 bg-white/[0.07]" />
            </div>

            <Button
              variant="secondary"
              fullWidth
              onClick={handleDemo}
              loading={demoLoading}
              icon={<Sparkles className="h-4 w-4 text-volt-400" />}
            >
              Open the demo workspace
            </Button>

            <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                <Check className="h-3 w-3 text-volt-400" /> Demo credentials pre-filled
              </p>
              <p className="mt-1.5 text-[11px] text-slate-400">
                {DEMO_EMAIL} <span className="text-slate-600">/</span> {DEMO_PASSWORD}
              </p>
            </div>

            <p className="mt-6 text-center text-xs text-slate-500">
              {isSignup ? 'Already have an account?' : 'New to FitSync?'}{' '}
              <Link
                to={isSignup ? '/login' : '/signup'}
                className="font-semibold text-volt-400 transition hover:text-volt-300"
              >
                {isSignup ? 'Log in' : 'Create an account'}
              </Link>
            </p>
            <p className="mt-3 text-center text-[10px] leading-relaxed text-slate-600">
              Demo authentication is stored locally in your browser. Do not use a real password.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
