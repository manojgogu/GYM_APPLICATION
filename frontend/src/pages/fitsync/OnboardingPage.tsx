import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Dumbbell,
  Flame,
  HeartPulse,
  Home,
  Ruler,
  ShieldCheck,
  Sparkles,
  Target,
  Utensils,
  Weight,
  Zap,
} from 'lucide-react';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { Brand } from '@/components/fitness/Brand';
import { Button } from '@/components/fitness/Button';
import { GlassCard } from '@/components/fitness/Card';
import { Input, Select } from '@/components/fitness/Field';
import { ProgressRing } from '@/components/fitness/ProgressRing';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import type {
  ActivityLevel,
  DietPreference,
  Equipment,
  FitnessGoal,
  FitnessLevel,
  FitnessProfile,
  WorkoutLocation,
} from '@/types/fitness';
import { ACTIVITY_LABELS, DIET_LABELS, GOAL_LABELS, calculateMacroTargets, cn } from '@/utils/fitness';

const STEPS = [
  { title: 'Body basics', description: 'The numbers behind your targets' },
  { title: 'Training goals', description: 'What we are building toward' },
  { title: 'Preferences', description: 'How and where you train' },
];

const GOAL_OPTIONS: Array<{ value: FitnessGoal; icon: typeof Flame; description: string }> = [
  { value: 'lose_weight', icon: Flame, description: 'Lose fat while keeping strength' },
  { value: 'build_muscle', icon: Dumbbell, description: 'Add size and balanced strength' },
  { value: 'get_stronger', icon: Zap, description: 'Push your main lifts heavier' },
  { value: 'improve_endurance', icon: HeartPulse, description: 'Build engine and stamina' },
  { value: 'stay_active', icon: Activity, description: 'Move more, feel better' },
];

const LEVELS: Array<{ value: FitnessLevel; title: string; description: string }> = [
  { value: 'beginner', title: 'Beginner', description: 'New or returning after a break' },
  { value: 'intermediate', title: 'Intermediate', description: 'Training consistently for 6+ months' },
  { value: 'advanced', title: 'Advanced', description: 'Years of structured training' },
];

const EQUIPMENT_OPTIONS: Array<{ value: Equipment; label: string }> = [
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'bands', label: 'Resistance bands' },
  { value: 'machines', label: 'Gym machines' },
  { value: 'kettlebell', label: 'Kettlebell' },
  { value: 'pullup_bar', label: 'Pull-up bar' },
];

const DIET_OPTIONS: Array<{ value: DietPreference; label: string; description: string }> = [
  { value: 'balanced', label: 'Balanced', description: 'Flexible mix of everything' },
  { value: 'high_protein', label: 'High protein', description: 'Prioritize protein and recovery' },
  { value: 'vegetarian', label: 'Vegetarian', description: 'No meat, includes dairy and eggs' },
  { value: 'vegan', label: 'Vegan', description: 'Fully plant-based foods' },
  { value: 'keto', label: 'Keto', description: 'Low carb, higher fat' },
];

function BootScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950">
      <div className="flex flex-col items-center gap-4">
        <Brand />
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-volt-400/30 border-t-volt-400" />
        <p className="text-xs text-slate-500">Preparing your setup…</p>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  const { data, loading, completeOnboarding } = useFitnessData();
  const toast = useFitnessToast();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useState<FitnessProfile | null>(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (data && !draft) setDraft(data.profile);
  }, [data, draft]);

  const targets = useMemo(() => (draft ? calculateMacroTargets(draft) : null), [draft]);

  if (loading || !data || !draft) return <BootScreen />;

  const update = <K extends keyof FitnessProfile>(key: K, value: FitnessProfile[K]) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
    setError(null);
  };

  const toggleGoal = (goal: FitnessGoal) => {
    setDraft((current) => {
      if (!current) return current;
      const exists = current.goals.includes(goal);
      if (exists && current.goals.length === 1) return current;
      const goals = exists
        ? current.goals.filter((item) => item !== goal)
        : [...current.goals, goal].slice(-2);
      return { ...current, goals };
    });
    setError(null);
  };

  const toggleEquipment = (equipment: Equipment) => {
    setDraft((current) => {
      if (!current) return current;
      const exists = current.equipment.includes(equipment);
      if (exists && current.equipment.length === 1) return current;
      return {
        ...current,
        equipment: exists
          ? current.equipment.filter((item) => item !== equipment)
          : [...current.equipment, equipment],
      };
    });
    setError(null);
  };

  const validateStep = (): string | null => {
    if (step === 0) {
      if (draft.age < 13 || draft.age > 90) return 'Age must be between 13 and 90.';
      if (draft.heightCm < 120 || draft.heightCm > 230) return 'Height must be between 120 and 230 cm.';
      if (draft.weightKg < 35 || draft.weightKg > 250) return 'Weight must be between 35 and 250 kg.';
      if (draft.targetWeightKg < 35 || draft.targetWeightKg > 250) return 'Target weight must be between 35 and 250 kg.';
    }
    if (step === 1) {
      if (draft.goals.length === 0) return 'Pick at least one fitness goal.';
      if (draft.weeklyGoal < 1 || draft.weeklyGoal > 7) return 'Choose between 1 and 7 sessions per week.';
    }
    if (step === 2 && draft.equipment.length === 0) return 'Select at least one equipment option.';
    return null;
  };

  const next = () => {
    const validation = validateStep();
    if (validation) {
      setError(validation);
      return;
    }
    setError(null);
    setStep((current) => Math.min(STEPS.length - 1, current + 1));
  };

  const finish = () => {
    const validation = validateStep();
    if (validation) {
      setError(validation);
      return;
    }
    completeOnboarding(draft);
    toast.success('Profile saved. Your first adaptive plan is ready.');
    navigate('/dashboard', { replace: true });
  };

  const primaryGoal = GOAL_OPTIONS.find((goal) => goal.value === draft.goals[0]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-950">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-app-radial" />
        <div className="absolute inset-0 grid-lines opacity-40" />
        <div className="orb -left-40 top-[-12rem] h-[34rem] w-[34rem] bg-volt-600/12 animate-breathe" />
      </div>

      <div className="relative z-10">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <Brand />
          <Link to="/dashboard" className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 transition hover:text-white">
            Skip for now <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </header>

        <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 pt-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12 lg:px-8 lg:pt-8">
          <div className="hidden lg:block">
            <StatusBadge tone="volt" icon={<Sparkles className="h-3 w-3" />}>Profile setup</StatusBadge>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-white">
              Your plan should fit
              <br />
              <span className="text-gradient">your actual life.</span>
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Three quick steps. We use these details to calculate starting macros and shape your first week of training.
            </p>

            <div className="mt-8 space-y-2">
              {STEPS.map((item, index) => (
                <div
                  key={item.title}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border px-3.5 py-3 transition',
                    index === step
                      ? 'border-volt-400/25 bg-volt-400/[0.06]'
                      : index < step
                        ? 'border-white/[0.06] bg-white/[0.02]'
                        : 'border-transparent',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold',
                      index < step
                        ? 'border-volt-400/40 bg-volt-400/15 text-volt-300'
                        : index === step
                          ? 'border-volt-400 bg-volt-400 text-ink-950'
                          : 'border-white/10 text-slate-600',
                    )}
                  >
                    {index < step ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                  <div>
                    <p className={cn('text-xs font-semibold', index <= step ? 'text-white' : 'text-slate-500')}>{item.title}</p>
                    <p className="text-[10px] text-slate-600">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {targets && (
              <GlassCard className="mt-8" glow>
                <div className="flex items-center gap-4">
                  <ProgressRing value={100} size={92} strokeWidth={8} tone="volt">
                    <span className="font-display text-lg font-bold text-white">100%</span>
                  </ProgressRing>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Live starting targets</p>
                    <p className="mt-1 font-display text-xl font-bold text-white">
                      {targets.calories} <span className="text-xs font-medium text-slate-500">kcal / day</span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {targets.protein}g protein · {targets.carbs}g carbs · {targets.fat}g fat
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-mint-300" />
                  <p className="text-[10px] text-slate-500">Calculated from your body data and activity level.</p>
                </div>
              </GlassCard>
            )}
          </div>

          <GlassCard padded={false} className="overflow-hidden">
            <div className="border-b border-white/[0.06] px-5 py-4 sm:px-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Step {step + 1} of 3</p>
                  <h2 className="mt-1 text-lg font-semibold text-white">{STEPS[step].title}</h2>
                </div>
                <div className="flex gap-1.5">
                  {STEPS.map((_, index) => (
                    <span
                      key={index}
                      className={cn('h-1 w-7 rounded-full transition-colors', index <= step ? 'bg-volt-400' : 'bg-white/10')}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="min-h-[390px] px-5 py-6 sm:px-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={reduceMotion ? false : { opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, x: -14 }}
                  transition={{ duration: 0.28 }}
                >
                  {step === 0 && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          label="Age"
                          type="number"
                          min={13}
                          max={90}
                          value={draft.age || ''}
                          onChange={(event) => update('age', Number(event.target.value))}
                          icon={<Activity className="h-4 w-4" />}
                        />
                        <Select
                          label="Gender"
                          value={draft.gender}
                          onChange={(event) => update('gender', event.target.value as FitnessProfile['gender'])}
                          options={[
                            { value: 'male', label: 'Male' },
                            { value: 'female', label: 'Female' },
                            { value: 'other', label: 'Other / prefer not to say' },
                          ]}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          label="Height (cm)"
                          type="number"
                          min={120}
                          max={230}
                          value={draft.heightCm || ''}
                          onChange={(event) => update('heightCm', Number(event.target.value))}
                          icon={<Ruler className="h-4 w-4" />}
                        />
                        <Input
                          label="Current weight (kg)"
                          type="number"
                          min={35}
                          max={250}
                          step="0.1"
                          value={draft.weightKg || ''}
                          onChange={(event) => update('weightKg', Number(event.target.value))}
                          icon={<Weight className="h-4 w-4" />}
                        />
                      </div>
                      <Input
                        label="Target weight (kg)"
                        type="number"
                        min={35}
                        max={250}
                        step="0.1"
                        value={draft.targetWeightKg || ''}
                        onChange={(event) => update('targetWeightKg', Number(event.target.value))}
                        icon={<Target className="h-4 w-4" />}
                        hint="You can change this any time as your goals evolve."
                      />
                      <Select
                        label="Daily activity outside training"
                        value={draft.activityLevel}
                        onChange={(event) => update('activityLevel', event.target.value as ActivityLevel)}
                        options={Object.entries(ACTIVITY_LABELS).map(([value, label]) => ({ value, label }))}
                        hint="This shapes your calorie baseline before exercise."
                      />
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-5">
                      <div>
                        <p className="form-label">Fitness goals <span className="normal-case tracking-normal text-slate-600">(choose up to 2)</span></p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {GOAL_OPTIONS.map((goal) => {
                            const Icon = goal.icon;
                            const active = draft.goals.includes(goal.value);
                            return (
                              <button
                                key={goal.value}
                                type="button"
                                onClick={() => toggleGoal(goal.value)}
                                aria-pressed={active}
                                className={cn(
                                  'flex items-start gap-2.5 rounded-xl border p-3 text-left transition',
                                  active
                                    ? 'border-volt-400/35 bg-volt-400/[0.07]'
                                    : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15',
                                )}
                              >
                                <span className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', active ? 'bg-volt-400/15 text-volt-300' : 'bg-white/[0.04] text-slate-500')}>
                                  <Icon className="h-3.5 w-3.5" />
                                </span>
                                <span>
                                  <span className={cn('block text-xs font-semibold', active ? 'text-white' : 'text-slate-300')}>{GOAL_LABELS[goal.value]}</span>
                                  <span className="block text-[10px] leading-relaxed text-slate-500">{goal.description}</span>
                                </span>
                                {active && <Check className="ml-auto mt-1 h-3.5 w-3.5 shrink-0 text-volt-400" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="form-label">Experience level</p>
                        <div className="grid grid-cols-3 gap-2">
                          {LEVELS.map((level) => {
                            const active = draft.fitnessLevel === level.value;
                            return (
                              <button
                                key={level.value}
                                type="button"
                                onClick={() => update('fitnessLevel', level.value)}
                                aria-pressed={active}
                                className={cn(
                                  'rounded-xl border px-2.5 py-3 text-left transition',
                                  active ? 'border-volt-400/35 bg-volt-400/[0.07]' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15',
                                )}
                              >
                                <span className={cn('block text-xs font-semibold', active ? 'text-white' : 'text-slate-300')}>{level.title}</span>
                                <span className="mt-0.5 block text-[9px] leading-relaxed text-slate-500">{level.description}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <p className="form-label mb-0">Sessions per week</p>
                          <span className="rounded-md border border-volt-400/20 bg-volt-400/10 px-2 py-0.5 text-[11px] font-bold text-volt-300">{draft.weeklyGoal} days</span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={7}
                          step={1}
                          value={draft.weeklyGoal}
                          onChange={(event) => update('weeklyGoal', Number(event.target.value))}
                          aria-label="Sessions per week"
                          className="mt-3"
                        />
                        <div className="mt-1.5 flex justify-between text-[9px] text-slate-600"><span>1</span><span>4</span><span>7</span></div>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-5">
                      <div>
                        <p className="form-label">Where do you train?</p>
                        <div className="grid grid-cols-2 gap-2">
                          {([
                            { value: 'gym' as WorkoutLocation, label: 'Gym', icon: Building2, description: 'Full equipment access' },
                            { value: 'home' as WorkoutLocation, label: 'Home', icon: Home, description: 'Minimal equipment' },
                          ]).map((option) => {
                            const Icon = option.icon;
                            const active = draft.location === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => update('location', option.value)}
                                aria-pressed={active}
                                className={cn(
                                  'flex items-center gap-3 rounded-xl border p-3 text-left transition',
                                  active ? 'border-volt-400/35 bg-volt-400/[0.07]' : 'border-white/[0.07] bg-white/[0.02]',
                                )}
                              >
                                <Icon className={cn('h-5 w-5', active ? 'text-volt-400' : 'text-slate-500')} />
                                <span>
                                  <span className={cn('block text-xs font-semibold', active ? 'text-white' : 'text-slate-300')}>{option.label}</span>
                                  <span className="block text-[9px] text-slate-500">{option.description}</span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="form-label">Available equipment <span className="normal-case tracking-normal text-slate-600">(select all)</span></p>
                        <div className="flex flex-wrap gap-1.5">
                          {EQUIPMENT_OPTIONS.map((option) => {
                            const active = draft.equipment.includes(option.value);
                            return (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => toggleEquipment(option.value)}
                                aria-pressed={active}
                                className={cn(
                                  'rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition',
                                  active ? 'border-volt-400/35 bg-volt-400/[0.08] text-volt-300' : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-white',
                                )}
                              >
                                {option.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="form-label">Dietary preference</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {DIET_OPTIONS.map((option) => {
                            const active = draft.dietaryPreference === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => update('dietaryPreference', option.value)}
                                aria-pressed={active}
                                className={cn(
                                  'flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition',
                                  active ? 'border-volt-400/35 bg-volt-400/[0.07]' : 'border-white/[0.07] bg-white/[0.02]',
                                )}
                              >
                                <Utensils className={cn('h-3.5 w-3.5 shrink-0', active ? 'text-volt-400' : 'text-slate-500')} />
                                <span>
                                  <span className={cn('block text-[11px] font-semibold', active ? 'text-white' : 'text-slate-300')}>{option.label}</span>
                                  <span className="block text-[9px] text-slate-500">{option.description}</span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-xl border border-volt-400/20 bg-volt-400/[0.05] p-3">
                        <div className="flex items-start gap-2">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-volt-400" />
                          <p className="text-[10px] leading-relaxed text-slate-400">
                            Ready to build a <span className="font-semibold text-white">{DIET_LABELS[draft.dietaryPreference].toLowerCase()}</span> plan for <span className="font-semibold text-white">{GOAL_LABELS[draft.goals[0]].toLowerCase()}</span>, training <span className="font-semibold text-white">{draft.weeklyGoal}×</span> per week at {draft.location}. Your first week is generated automatically.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="border-t border-white/[0.06] bg-ink-900/40 px-5 py-4 sm:px-6">
              {error && <p className="mb-3 text-xs text-rose-400" role="alert">{error}</p>}
              <div className="flex items-center justify-between gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => (step === 0 ? navigate('/dashboard') : setStep((current) => current - 1))}
                  icon={<ArrowLeft className="h-3.5 w-3.5" />}
                >
                  {step === 0 ? 'Dashboard' : 'Back'}
                </Button>
                {step < STEPS.length - 1 ? (
                  <Button onClick={next} iconRight={<ArrowRight className="h-4 w-4" />}>
                    Continue
                  </Button>
                ) : (
                  <Button onClick={finish} iconRight={<Check className="h-4 w-4" />}>
                    Build my plan
                  </Button>
                )}
              </div>
            </div>
          </GlassCard>

          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-4 lg:hidden">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Selected plan</p>
            <p className="mt-1 text-sm font-semibold text-white">
              {primaryGoal?.value ? GOAL_LABELS[primaryGoal.value] : 'Build muscle'} · {draft.weeklyGoal}× / week
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {targets?.calories ?? 0} kcal · {targets?.protein ?? 0}g protein target
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
