import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Brain,
  CalendarDays,
  Check,
  Dumbbell,
  Flame,
  Instagram,
  Menu,
  Play,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Timer,
  TrendingUp,
  Twitter,
  Utensils,
  X,
  Youtube,
  Zap,
} from 'lucide-react';
import { useFitnessAuth } from '@/context/FitnessAuthContext';
import { Brand } from '@/components/fitness/Brand';
import { Avatar } from '@/components/fitness/Avatar';
import { Button } from '@/components/fitness/Button';
import { Counter } from '@/components/fitness/Counter';
import { GlassCard } from '@/components/fitness/Card';
import { ProgressRing } from '@/components/fitness/ProgressRing';
import { Reveal } from '@/components/fitness/Reveal';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { IMAGES } from '@/services/media';
import { cn } from '@/utils/fitness';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Form AI', href: '#analyzer' },
  { label: 'Nutrition', href: '#nutrition' },
];

function LandingNav() {
  const [open, setOpen] = useState(false);
  const { user } = useFitnessAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.05] bg-ink-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Brand to="/" />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Landing navigation">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-xs font-medium text-slate-400 transition hover:text-white">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 sm:flex">
          {user ? (
            <Link to="/dashboard">
              <Button size="sm" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
                Open dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
                  Get started
                </Button>
              </Link>
            </>
          )}
        </div>
        <button
          onClick={() => setOpen((current) => !current)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 sm:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/[0.06] bg-ink-900/95 sm:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/[0.05]"
                >
                  {link.label}
                </a>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-2">
                {user ? (
                  <Link to="/dashboard" className="col-span-2">
                    <Button fullWidth size="sm">Open dashboard</Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login">
                      <Button fullWidth size="sm" variant="secondary">Log in</Button>
                    </Link>
                    <Link to="/signup">
                      <Button fullWidth size="sm">Get started</Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function HeroVisual() {
  const reduceMotion = useReducedMotion();
  const float = reduceMotion ? undefined : { y: [0, -10, 0] };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[540px] lg:max-w-none"
    >
      <div className="absolute -inset-6 rounded-[3rem] bg-volt-500/[0.09] blur-3xl" />
      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 shadow-panel">
        <img
          src={IMAGES.heroAthlete}
          alt="Athlete training with a barbell in a dark gym"
          className="h-[430px] w-full object-cover object-center sm:h-[520px] lg:h-[600px]"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/45 via-transparent to-transparent" />

        <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/15 bg-ink-950/55 px-3 py-1.5 backdrop-blur-xl">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-volt-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-volt-400" />
          </span>
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white">Synced today</span>
        </div>

        <div className="absolute inset-x-5 bottom-5">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-volt-400">Today's focus</p>
              <p className="mt-1 font-display text-2xl font-bold text-white">Push Power</p>
              <p className="text-xs text-slate-300/80">Chest · Shoulders · Triceps · 50 min</p>
            </div>
            <StatusBadge tone="volt" dot>On plan</StatusBadge>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Exercises', value: '6' },
              { label: 'Volume', value: '8.4t' },
              { label: 'Est. burn', value: '420' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/10 bg-ink-950/55 px-3 py-2 backdrop-blur-xl">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">{item.label}</p>
                <p className="mt-0.5 font-display text-sm font-bold text-white">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <motion.div
        animate={float}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-4 top-16 hidden w-[178px] rounded-2xl border border-white/10 bg-ink-850/92 p-3.5 shadow-panel backdrop-blur-xl sm:block lg:-left-12"
      >
        <div className="flex items-center gap-3">
          <ProgressRing value={86} size={56} strokeWidth={7} tone="volt" className="shrink-0">
            <span className="font-display text-sm font-bold text-white">86</span>
          </ProgressRing>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">Readiness</p>
            <p className="mt-0.5 text-xs font-semibold text-white">Primed to train</p>
            <p className="text-[10px] text-mint-300">Sleep + HRV good</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        animate={reduceMotion ? undefined : { y: [0, 9, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        className="absolute -right-3 top-1/2 hidden w-[190px] rounded-2xl border border-white/10 bg-ink-850/92 p-3.5 shadow-panel backdrop-blur-xl sm:block lg:-right-10"
      >
        <div className="flex items-center justify-between">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">Calories</p>
          <Flame className="h-3.5 w-3.5 text-volt-400" />
        </div>
        <p className="mt-1 font-display text-xl font-bold text-white">
          <Counter value={1860} /> <span className="text-xs font-medium text-slate-500">/ 2460</span>
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '76%' }}
            transition={{ duration: 1.2, delay: 0.9 }}
            className="h-full rounded-full bg-volt-gradient"
          />
        </div>
        <p className="mt-1.5 text-[10px] text-slate-500">600 kcal left · 138 g protein</p>
      </motion.div>

      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
        className="absolute -bottom-5 left-8 hidden items-center gap-2 rounded-full border border-mint-400/25 bg-ink-850/92 py-2 pl-2 pr-3.5 shadow-panel backdrop-blur-xl sm:flex"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-mint-400/15 text-mint-300">
          <Zap className="h-3.5 w-3.5" />
        </span>
        <span className="text-[10px] font-semibold text-white">12 day streak <span className="text-slate-500">· personal best</span></span>
      </motion.div>
    </motion.div>
  );
}

function Hero() {
  const { user } = useFitnessAuth();
  const reduceMotion = useReducedMotion();
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduceMotion ? 0 : 0.09, delayChildren: 0.1 } },
  };
  const item = {
    hidden: { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const } },
  };

  return (
    <section className="relative overflow-hidden pb-16 pt-12 sm:pt-16 lg:pb-24 lg:pt-20">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div variants={item}>
            <StatusBadge tone="volt" icon={<Sparkles className="h-3 w-3" />}>
              AI-powered fitness coaching
            </StatusBadge>
          </motion.div>
          <motion.h1 variants={item} className="mt-5 font-display text-[2.65rem] font-extrabold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-[4.15rem]">
            Train smarter.
            <br />
            Eat better.
            <br />
            <span className="text-gradient text-glow">Sync your progress.</span>
          </motion.h1>
          <motion.p variants={item} className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-400 sm:text-base">
            FitSync turns your goals, training and nutrition into one adaptive coaching system — personalized workouts, macro tracking and form feedback that keep every rep moving you forward.
          </motion.p>
          <motion.div variants={item} className="mt-7 flex flex-wrap items-center gap-3">
            <Link to={user ? '/dashboard' : '/signup'}>
              <Button size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
                {user ? 'Open your dashboard' : 'Start free assessment'}
              </Button>
            </Link>
            <a href="#analyzer">
              <Button size="lg" variant="secondary" icon={<Play className="h-4 w-4" />}>
                See the form AI
              </Button>
            </a>
          </motion.div>
          <motion.div variants={item} className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-volt-400" /> No credit card</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-volt-400" /> Local-first demo</span>
            <span className="flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-volt-400" /> Setup in 2 minutes</span>
          </motion.div>

          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-6 border-t border-white/[0.07] pt-6">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {['Maya Chen', 'Jordan Reed', 'Sam Okafor'].map((name) => (
                  <Avatar key={name} name={name} size="xs" className="ring-2 ring-ink-950" />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-0.5 text-volt-400">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <p className="text-[10px] text-slate-500">Loved by 12,000+ athletes</p>
              </div>
            </div>
            <div className="hidden h-8 w-px bg-white/10 sm:block" />
            <div>
              <p className="font-display text-lg font-bold text-white"><Counter value={96} suffix="%" /></p>
              <p className="text-[10px] text-slate-500">plan adherence in 30 days</p>
            </div>
            <div className="hidden h-8 w-px bg-white/10 sm:block" />
            <div>
              <p className="font-display text-lg font-bold text-white"><Counter value={4.9} decimals={1} /></p>
              <p className="text-[10px] text-slate-500">average member rating</p>
            </div>
          </motion.div>
        </motion.div>

        <HeroVisual />
      </div>
    </section>
  );
}

function TrustMarquee() {
  const brands = ['IRONHOUSE', 'PULSEFIT', 'VERTEX LAB', 'APEX ATHLETIC', 'REPLAB', 'NORTHSTAR'];
  return (
    <section className="border-y border-white/[0.05] bg-white/[0.015] py-5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-8">
          <p className="shrink-0 text-[9px] font-bold uppercase tracking-[0.24em] text-slate-600">Built for every training floor</p>
          <div className="mask-fade-r relative w-full overflow-hidden">
            <div className="marquee-track flex w-max animate-marquee items-center gap-10">
              {[...brands, ...brands].map((brand, index) => (
                <span key={`${brand}-${index}`} className="whitespace-nowrap font-display text-xs font-bold tracking-[0.18em] text-slate-600/80">
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  {
    icon: Brain,
    title: 'Adaptive workout plans',
    description: 'A weekly plan built around your level, equipment and recovery — with clear sets, reps and rest.',
    visual: (
      <div className="flex items-end gap-1.5">
        {[40, 65, 50, 85, 70, 92, 58].map((height, index) => (
          <motion.span
            key={index}
            initial={{ height: 6 }}
            whileInView={{ height }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.05, duration: 0.6 }}
            className={cn('w-4 rounded-t-md', index === 5 ? 'bg-volt-400' : 'bg-volt-400/20')}
          />
        ))}
      </div>
    ),
  },
  {
    icon: Utensils,
    title: 'Smart nutrition coaching',
    description: 'Calories, protein, carbs and fats calculated from your body data and logged meals in real time.',
    visual: (
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: 'Protein', value: '184g' },
          { label: 'Carbs', value: '262g' },
          { label: 'Fat', value: '74g' },
        ].map((macro) => (
          <div key={macro.label} className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2 py-1.5">
            <p className="text-[8px] uppercase tracking-wide text-slate-500">{macro.label}</p>
            <p className="text-[11px] font-bold text-white">{macro.value}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    icon: ScanLine,
    title: 'AI form analysis',
    description: 'Upload a lift, pick an exercise and get posture feedback with corrections and form cues.',
    visual: (
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-volt-400" />
          <span className="text-[10px] text-slate-400">17 landmarks tracked</span>
        </div>
        <span className="rounded-md bg-volt-400/10 px-1.5 py-0.5 text-[9px] font-bold text-volt-300">SCORE 82</span>
      </div>
    ),
  },
  {
    icon: TrendingUp,
    title: 'Progress intelligence',
    description: 'Weight trends, personal records and volume charts that update every time you log a session.',
    visual: (
      <div className="flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-mint-300" />
        <span className="text-[11px] font-semibold text-white">-4.8 kg</span>
        <span className="text-[9px] text-slate-500">in 12 weeks</span>
      </div>
    ),
  },
  {
    icon: CalendarDays,
    title: 'Training schedule',
    description: 'A weekly calendar with reminders and completion tracking so consistency becomes automatic.',
    visual: (
      <div className="flex gap-1">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
          <span
            key={`${day}-${index}`}
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-md text-[9px] font-bold',
              index < 4 ? 'bg-volt-400/15 text-volt-300' : 'border border-white/[0.07] text-slate-600',
            )}
          >
            {day}
          </span>
        ))}
      </div>
    ),
  },
  {
    icon: Sparkles,
    title: 'Always-on AI coach',
    description: 'Ask about plateaus, protein targets or recovery and get suggestions shaped by your actual data.',
    visual: (
      <div className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-2 text-[10px] text-slate-400">
        “Your protein is 22g short — add Greek yogurt.”
      </div>
    ),
  },
];

function Features() {
  return (
    <section id="features" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-volt-400">One system. Every rep.</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              Everything your fitness <span className="text-gradient">actually needs</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              No more juggling five apps. Training, nutrition, scheduling and feedback live in one calm, connected dashboard.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={index * 0.05}>
                <GlassCard hover className="h-full">
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-volt-400/20 bg-volt-400/[0.08] text-volt-400">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[10px] font-bold text-slate-700">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-white">{feature.title}</h3>
                  <p className="mt-2 min-h-[52px] text-xs leading-relaxed text-slate-400">{feature.description}</p>
                  <div className="mt-5 border-t border-white/[0.06] pt-4">{feature.visual}</div>
                </GlassCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    icon: Target,
    step: '01',
    title: 'Build your profile',
    description: 'Tell FitSync your body stats, goals, training location and equipment. We calculate your starting macros instantly.',
  },
  {
    icon: Brain,
    step: '02',
    title: 'Get your adaptive plan',
    description: 'Receive a weekly workout split and nutrition target designed for your level — beginner through advanced.',
  },
  {
    icon: TrendingUp,
    step: '03',
    title: 'Train, log, level up',
    description: 'Complete sessions, log meals and weigh-ins. Your charts, records and coaching insights update live.',
  },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="relative border-y border-white/[0.05] bg-white/[0.012] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-volt-400">How it works</p>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                From first assessment to
                <br />
                <span className="text-gradient">your strongest month.</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
                FitSync does the planning so you can focus on execution. Every input sharpens the next week of coaching.
              </p>
              <div className="mt-8 rounded-2xl border border-white/[0.07] bg-ink-850/60 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-volt-400/10 text-volt-400">
                    <Timer className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">Average setup time</p>
                    <p className="text-[11px] text-slate-500">2 minutes · no equipment required to begin</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="relative space-y-3">
            <div className="absolute bottom-8 left-[27px] top-8 hidden w-px bg-gradient-to-b from-volt-400/40 via-white/10 to-transparent sm:block" />
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.step} delay={index * 0.08}>
                  <div className="relative flex gap-4 rounded-2xl border border-white/[0.06] bg-ink-800/50 p-4 transition hover:border-volt-400/20 hover:bg-ink-800/70 sm:p-5">
                    <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-volt-400/20 bg-ink-900 text-volt-400 shadow-glow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="pt-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold tracking-[0.16em] text-slate-600">{step.step}</span>
                        <h3 className="text-sm font-semibold text-white">{step.title}</h3>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{step.description}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function PosePreview() {
  const points = [
    { x: 50, y: 12 },
    { x: 41, y: 27 },
    { x: 59, y: 27 },
    { x: 34, y: 42 },
    { x: 66, y: 42 },
    { x: 39, y: 56 },
    { x: 61, y: 56 },
    { x: 45, y: 52 },
    { x: 55, y: 52 },
    { x: 42, y: 72 },
    { x: 58, y: 72 },
    { x: 40, y: 91 },
    { x: 60, y: 91 },
  ];
  const edges: Array<[number, number]> = [
    [0, 1], [0, 2], [1, 2], [1, 3], [3, 5], [2, 4], [4, 6], [1, 7], [2, 8], [7, 8], [7, 9], [9, 11], [8, 10], [10, 12],
  ];
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {edges.map(([from, to]) => (
        <line
          key={`${from}-${to}`}
          x1={points[from].x}
          y1={points[from].y}
          x2={points[to].x}
          y2={points[to].y}
          stroke="#b6ff3b"
          strokeWidth="0.5"
          strokeOpacity="0.7"
        />
      ))}
      {points.map((point, index) => (
        <circle key={index} cx={point.x} cy={point.y} r="0.9" fill="#b6ff3b" opacity="0.95" />
      ))}
    </svg>
  );
}

function AnalyzerShowcase() {
  return (
    <section id="analyzer" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div>
              <StatusBadge tone="mint" icon={<ScanLine className="h-3 w-3" />}>Form intelligence</StatusBadge>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                See your movement
                <br />
                <span className="text-gradient">the way a coach does.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-400">
                Upload a squat, push-up or deadlift. The analyzer is architected for pose-estimation backends and returns joint landmarks, rep detection, tempo and corrective cues.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  'Exercise-specific posture checkpoints',
                  'Joint landmarks and movement tracking overlay',
                  'Plain-English corrections with form cues',
                  'Clear demo mode when no AI backend is connected',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <span className="mt-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-volt-400/15 text-volt-400">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/analyzer">
                  <Button iconRight={<ArrowRight className="h-4 w-4" />}>Try the analyzer</Button>
                </Link>
                <Link to="/login">
                  <Button variant="secondary" icon={<Play className="h-4 w-4" />}>Open demo workspace</Button>
                </Link>
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-[10px] text-slate-600">
                <ShieldCheck className="h-3 w-3" /> Never claims an analysis without a connected backend.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative">
              <div className="absolute -inset-4 rounded-[2rem] bg-mint-500/[0.06] blur-3xl" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-ink-850 shadow-panel">
                <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-rose-400/70" />
                    <span className="h-2 w-2 rounded-full bg-amber-400/70" />
                    <span className="h-2 w-2 rounded-full bg-mint-400/70" />
                    <span className="ml-2 text-[10px] font-semibold text-slate-400">squat_set_04.mp4</span>
                  </div>
                  <StatusBadge tone="amber">Demo preview</StatusBadge>
                </div>
                <div className="relative h-[300px] overflow-hidden sm:h-[340px]">
                  <img src={IMAGES.analyzer} alt="Athlete performing a squat" className="h-full w-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-ink-950/25" />
                  <PosePreview />
                  <div className="absolute inset-x-0 top-0 h-px animate-scan-line bg-gradient-to-r from-transparent via-volt-400 to-transparent opacity-70" />
                  <div className="absolute left-3 top-3 rounded-lg border border-white/10 bg-ink-950/70 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur">
                    Barbell Back Squat
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 grid grid-cols-3 gap-2">
                    {[
                      { label: 'Form score', value: '82', tone: 'text-volt-300' },
                      { label: 'Reps', value: '5', tone: 'text-white' },
                      { label: 'Tempo', value: '3.1s', tone: 'text-white' },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl border border-white/10 bg-ink-950/65 px-2.5 py-2 backdrop-blur">
                        <p className="text-[8px] uppercase tracking-[0.12em] text-slate-500">{stat.label}</p>
                        <p className={cn('font-display text-base font-bold', stat.tone)}>{stat.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-2 p-4">
                  {[
                    { label: 'Knee tracking', status: 'Adjust', detail: 'Right knee drifts inward at bottom', tone: 'warning' },
                    { label: 'Squat depth', status: 'Good', detail: 'Hip crease below parallel', tone: 'good' },
                    { label: 'Descent tempo', status: 'Adjust', detail: 'Slow the final third of the descent', tone: 'warning' },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        <span className={cn('h-1.5 w-1.5 rounded-full', row.tone === 'good' ? 'bg-mint-400' : 'bg-amber-400')} />
                        <div>
                          <p className="text-[11px] font-semibold text-white">{row.label}</p>
                          <p className="text-[9px] text-slate-500">{row.detail}</p>
                        </div>
                      </div>
                      <span className={cn('text-[9px] font-bold uppercase tracking-wide', row.tone === 'good' ? 'text-mint-300' : 'text-amber-300')}>
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function NutritionShowcase() {
  return (
    <section id="nutrition" className="relative border-y border-white/[0.05] bg-white/[0.012] py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8">
        <Reveal>
          <div className="relative order-2 lg:order-1">
            <div className="absolute -inset-4 rounded-[2rem] bg-volt-500/[0.06] blur-3xl" />
            <div className="relative grid grid-cols-2 gap-3">
              <div className="col-span-2 overflow-hidden rounded-[1.75rem] border border-white/10">
                <img src={IMAGES.foodBowl} alt="Balanced healthy meal bowl" className="h-52 w-full object-cover sm:h-60" loading="lazy" />
              </div>
              <GlassCard className="col-span-2 sm:col-span-1" padded>
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">Today's macros</p>
                <div className="mt-3 flex items-center gap-4">
                  <ProgressRing value={76} size={84} strokeWidth={8} tone="volt">
                    <span className="font-display text-lg font-bold text-white">76%</span>
                  </ProgressRing>
                  <div className="flex-1 space-y-2">
                    {[
                      { label: 'Protein', value: '138 / 184g', width: '75%' },
                      { label: 'Carbs', value: '198 / 262g', width: '76%' },
                      { label: 'Fat', value: '52 / 74g', width: '70%' },
                    ].map((macro) => (
                      <div key={macro.label}>
                        <div className="flex justify-between text-[9px]">
                          <span className="text-slate-500">{macro.label}</span>
                          <span className="text-slate-300">{macro.value}</span>
                        </div>
                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                          <div className="h-full rounded-full bg-volt-400/80" style={{ width: macro.width }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </GlassCard>
              <GlassCard className="col-span-2 sm:col-span-1" padded>
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">Coach suggestion</p>
                  <Sparkles className="h-3.5 w-3.5 text-volt-400" />
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  “You’re 22g short on protein. Add Greek yogurt with berries — 100 kcal, 17g protein.”
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="rounded-full bg-mint-400/10 px-2 py-0.5 text-[9px] font-bold text-mint-300">HIGH PROTEIN</span>
                  <span className="text-[9px] text-slate-500">2 min prep</span>
                </div>
              </GlassCard>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="order-1 lg:order-2">
            <StatusBadge tone="volt" icon={<Utensils className="h-3 w-3" />}>Nutrition coach</StatusBadge>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
              Fuel the work.
              <br />
              <span className="text-gradient">Not the guesswork.</span>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-400">
              Your calorie and macro targets are calculated from your body data, activity level and goal — then adjusted as your weight trend changes.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-3">
              {[
                { icon: Flame, label: 'Calories', value: 'Auto-calculated' },
                { icon: BarChart3, label: 'Macros', value: 'Protein-first' },
                { icon: Utensils, label: 'Food log', value: 'Searchable library' },
                { icon: Target, label: 'Meal plans', value: 'Diet-aware' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-xl border border-white/[0.07] bg-ink-850/50 p-3">
                    <Icon className="h-4 w-4 text-volt-400" />
                    <p className="mt-2 text-[10px] uppercase tracking-wide text-slate-500">{item.label}</p>
                    <p className="text-xs font-semibold text-white">{item.value}</p>
                  </div>
                );
              })}
            </div>
            <Link to="/nutrition" className="mt-7 inline-flex items-center gap-1.5 text-xs font-semibold text-volt-400 transition hover:gap-2.5 hover:text-volt-300">
              Explore nutrition coach <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  {
    name: 'Maya Chen',
    role: 'Marathon runner · 14 week streak',
    quote:
      'The weekly plan finally made strength training fit around my runs. I stopped guessing and started hitting every session.',
    result: '-6.2 kg',
  },
  {
    name: 'Jordan Reed',
    role: 'Intermediate lifter',
    quote:
      'Seeing my protein target update from what I actually logged changed everything. The coach nudges are short and useful.',
    result: '+18 kg squat',
  },
  {
    name: 'Sam Okafor',
    role: 'Home training · beginner',
    quote:
      'I only have dumbbells and a band, and the plan still feels like it was written for me. The empty states guided me early on.',
    result: '92% adherence',
  },
];

function Testimonials() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-volt-400">Real results</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">Built for consistent people.</h2>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-slate-500">
              Results shown are representative demo testimonials for the FitSync experience.
            </p>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial, index) => (
            <Reveal key={testimonial.name} delay={index * 0.06}>
              <GlassCard hover className="flex h-full flex-col">
                <div className="flex items-center gap-0.5 text-volt-400">
                  {Array.from({ length: 5 }).map((_, star) => (
                    <Star key={star} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <p className="mt-4 flex-1 text-xs leading-relaxed text-slate-300">“{testimonial.quote}”</p>
                <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={testimonial.name} size="sm" />
                    <div>
                      <p className="text-xs font-semibold text-white">{testimonial.name}</p>
                      <p className="text-[10px] text-slate-500">{testimonial.role}</p>
                    </div>
                  </div>
                  <span className="rounded-full border border-mint-400/20 bg-mint-400/[0.07] px-2 py-1 text-[10px] font-bold text-mint-300">
                    {testimonial.result}
                  </span>
                </div>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  const { user } = useFitnessAuth();
  return (
    <section className="px-4 pb-20 sm:px-6 lg:px-8">
      <Reveal>
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-volt-400/20 bg-gradient-to-br from-volt-400/[0.1] via-ink-850 to-mint-500/[0.06] px-6 py-14 text-center sm:px-12">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-volt-400/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-mint-400/10 blur-3xl" />
          <div className="relative">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-volt-400/25 bg-volt-400/10 text-volt-400">
              <Dumbbell className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-3xl font-bold text-white sm:text-4xl">
              Your next rep starts <span className="text-gradient">here.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-400">
              Build your profile, get your first adaptive plan and start syncing training with nutrition today.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to={user ? '/dashboard' : '/signup'}>
                <Button size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {user ? 'Return to dashboard' : 'Create your free profile'}
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="secondary" icon={<Sparkles className="h-4 w-4" />}>
                  Try the demo account
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-[10px] text-slate-600">Demo login: demo@fitsync.app · demo1234</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Footer() {
  const productLinks = [
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Workout planner', to: '/planner' },
    { label: 'Nutrition coach', to: '/nutrition' },
    { label: 'Form analyzer', to: '/analyzer' },
  ];
  const accountLinks = [
    { label: 'Log in', to: '/login' },
    { label: 'Create account', to: '/signup' },
    { label: 'Fitness profile', to: '/profile' },
    { label: 'Settings', to: '/settings' },
  ];
  return (
    <footer className="border-t border-white/[0.06] bg-ink-950/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Brand to="/" />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-slate-500">
              An AI-powered fitness and nutrition coach. Designed as a premium local-first demo, ready for a real Spring Boot and pose-analysis backend.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {[
                { icon: Instagram, label: 'Instagram' },
                { icon: Youtube, label: 'YouTube' },
                { icon: Twitter, label: 'X' },
              ].map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.label === 'Instagram' ? 'https://instagram.com' : social.label === 'YouTube' ? 'https://youtube.com' : 'https://x.com'}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-slate-500 transition hover:border-volt-400/25 hover:text-volt-400"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                );
              })}
            </div>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Product</p>
            <ul className="mt-4 space-y-2.5">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-xs text-slate-500 transition hover:text-white">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Account</p>
            <ul className="mt-4 space-y-2.5">
              {accountLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-xs text-slate-500 transition hover:text-white">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Coach notes</p>
            <div className="mt-4 space-y-2.5 text-xs text-slate-500">
              <p className="flex items-start gap-2"><Check className="mt-0.5 h-3 w-3 shrink-0 text-volt-400/70" /> Demo data is stored locally</p>
              <p className="flex items-start gap-2"><Check className="mt-0.5 h-3 w-3 shrink-0 text-volt-400/70" /> No API keys in the client</p>
              <p className="flex items-start gap-2"><Check className="mt-0.5 h-3 w-3 shrink-0 text-volt-400/70" /> AI results labeled honestly</p>
            </div>
            <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
              <p className="text-[10px] font-semibold text-slate-300">Need the demo?</p>
              <p className="mt-1 text-[10px] text-slate-500">demo@fitsync.app</p>
              <p className="text-[10px] text-slate-500">demo1234</p>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 sm:flex-row">
          <p className="text-[10px] text-slate-600">© {new Date().getFullYear()} FitSync. A design and engineering demo.</p>
          <p className="flex items-center gap-1.5 text-[10px] text-slate-600">
            <ShieldCheck className="h-3 w-3" /> Local demo · no video leaves your device
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-app-radial" />
        <div className="absolute inset-0 grid-lines opacity-50" />
        <div className="orb -left-48 top-[-10rem] h-[38rem] w-[38rem] bg-volt-700/15 animate-breathe" />
        <div className="orb -right-40 top-[36rem] h-[32rem] w-[32rem] bg-mint-600/[0.08]" />
        <div className="absolute inset-0 noise" />
      </div>
      <div className="relative z-10">
        <LandingNav />
        <Hero />
        <TrustMarquee />
        <Features />
        <HowItWorks />
        <AnalyzerShowcase />
        <NutritionShowcase />
        <Testimonials />
        <FinalCTA />
        <Footer />
      </div>
    </div>
  );
}
