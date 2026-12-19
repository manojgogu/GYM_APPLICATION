import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  Building2,
  CalendarDays,
  Check,
  Droplets,
  Dumbbell,
  Flame,
  Home,
  MapPin,
  Pencil,
  Ruler,
  Scale,
  Settings,
  Sparkles,
  Target,
  Trophy,
  UserRound,
  Utensils,
  Zap,
} from 'lucide-react';
import { useFitnessAuth } from '@/context/FitnessAuthContext';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { PageHeader } from '@/components/fitness/PageHeader';
import { GlassCard, CardHeader } from '@/components/fitness/Card';
import { Button } from '@/components/fitness/Button';
import { Avatar } from '@/components/fitness/Avatar';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { ProgressRing } from '@/components/fitness/ProgressRing';
import { MacroBar } from '@/components/fitness/MacroBar';
import { Modal } from '@/components/fitness/Modal';
import { Input, Select } from '@/components/fitness/Field';
import type {
  ActivityLevel,
  DietPreference,
  Equipment,
  FitnessGoal,
  FitnessLevel,
  FitnessProfile,
  WorkoutLocation,
} from '@/types/fitness';
import {
  ACTIVITY_LABELS,
  DIET_LABELS,
  GOAL_LABELS,
  LEVEL_LABELS,
  LOCATION_LABELS,
  bmiFor,
  bmiLabel,
  cn,
  formatWeight,
  round,
  streakFromDates,
  todayISO,
  uid,
} from '@/utils/fitness';

const GOALS: FitnessGoal[] = ['lose_weight', 'build_muscle', 'get_stronger', 'improve_endurance', 'stay_active'];
const EQUIPMENT: Array<{ value: Equipment; label: string }> = [
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'bands', label: 'Bands' },
  { value: 'machines', label: 'Machines' },
  { value: 'kettlebell', label: 'Kettlebell' },
  { value: 'pullup_bar', label: 'Pull-up bar' },
];

export default function FitnessProfilePage() {
  const { user, isDemo, updateAccount } = useFitnessAuth();
  const { data, updateProfile, addWeight } = useFitnessData();
  const toast = useFitnessToast();
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState<FitnessProfile | null>(null);

  useEffect(() => {
    if (editOpen && data) setDraft({ ...data.profile });
  }, [editOpen, data]);

  if (!data) return null;
  const { profile, targets } = data;

  const bmi = bmiFor(profile);
  const metric = data.settings.units !== 'imperial';
  const startWeight = data.weightEntries[0]?.weightKg ?? profile.weightKg;
  const totalDelta = Math.abs(startWeight - profile.targetWeightKg);
  const remainingDelta = Math.abs(profile.weightKg - profile.targetWeightKg);
  const goalProgress =
    totalDelta === 0 ? 100 : Math.max(0, Math.min(100, Math.round(((totalDelta - remainingDelta) / totalDelta) * 100)));
  const streak = streakFromDates(data.workoutLogs.map((log) => log.date));
  const totalSessions = data.workoutLogs.length;
  const latestPRs = data.personalRecords.slice(0, 3);
  const memberSince = new Date(profile.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  const saveProfile = () => {
    if (!draft) return;
    if (draft.fullName.trim().length < 2) {
      toast.error('Please enter your name.');
      return;
    }
    if (draft.age < 13 || draft.age > 90 || draft.heightCm < 120 || draft.heightCm > 230) {
      toast.error('Check your age and height values.');
      return;
    }
    if (draft.weightKg < 35 || draft.weightKg > 250 || draft.targetWeightKg < 35 || draft.targetWeightKg > 250) {
      toast.error('Weight values must be between 35 and 250 kg.');
      return;
    }
    const normalized = { ...draft, fullName: draft.fullName.trim() };
    updateProfile(normalized);
    if (Math.abs(draft.weightKg - profile.weightKg) >= 0.05) {
      addWeight({ id: uid('weight'), date: todayISO(), weightKg: draft.weightKg });
    }
    if (draft.fullName.trim() !== user?.name) {
      updateAccount({ name: draft.fullName.trim() });
    }
    toast.success('Profile updated. Targets and insights recalculated.');
    setEditOpen(false);
  };

  const update = <K extends keyof FitnessProfile>(key: K, value: FitnessProfile[K]) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  };

  const toggleGoal = (goal: FitnessGoal) => {
    setDraft((current) => {
      if (!current) return current;
      const exists = current.goals.includes(goal);
      if (exists && current.goals.length === 1) return current;
      const goals = exists ? current.goals.filter((item) => item !== goal) : [...current.goals, goal].slice(-2);
      return { ...current, goals };
    });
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
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Your baseline"
        title="Fitness profile"
        description="The stats behind your plan, targets and coaching insights."
        actions={
          <>
            <Link to="/settings">
              <Button variant="secondary" size="sm" icon={<Settings className="h-3.5 w-3.5" />}>
                Settings
              </Button>
            </Link>
            <Button size="sm" onClick={() => setEditOpen(true)} icon={<Pencil className="h-3.5 w-3.5" />}>
              Edit profile
            </Button>
          </>
        }
      />

      <GlassCard className="relative overflow-hidden" padded={false}>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-volt-400/[0.08] via-transparent to-mint-400/[0.05]" />
        <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <Avatar name={profile.fullName} size="lg" online />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-white sm:text-2xl">{profile.fullName}</h2>
                <StatusBadge tone={isDemo ? 'volt' : 'slate'}>{isDemo ? 'Demo member' : 'Local member'}</StatusBadge>
              </div>
              <p className="mt-1 text-xs text-slate-500">{profile.email}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {profile.goals.map((goal) => (
                  <StatusBadge key={goal} tone="mint">
                    {GOAL_LABELS[goal]}
                  </StatusBadge>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <HeaderStat label="BMI" value={`${bmi}`} hint={bmiLabel(bmi)} />
            <HeaderStat label="Member since" value={memberSince} hint={`${LEVEL_LABELS[profile.fitnessLevel]}`} />
            <HeaderStat label="Weekly goal" value={`${profile.weeklyGoal}×`} hint="sessions" />
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <GlassCard>
            <CardHeader
              title="Body metrics"
              description="Used to estimate energy needs and training load"
              icon={<UserRound className="h-4 w-4" />}
              action={
                <button
                  onClick={() => setEditOpen(true)}
                  className="flex items-center gap-1 text-[10px] font-semibold text-volt-400 hover:text-volt-300"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
              }
            />
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <Metric icon={<CalendarDays className="h-4 w-4" />} label="Age" value={`${profile.age}`} hint="years" />
              <Metric icon={<Ruler className="h-4 w-4" />} label="Height" value={`${profile.heightCm}`} hint="cm" />
              <Metric
                icon={<Scale className="h-4 w-4" />}
                label="Current weight"
                value={formatWeight(profile.weightKg, metric)}
                hint="latest logged"
              />
              <Metric
                icon={<Target className="h-4 w-4" />}
                label="Target weight"
                value={formatWeight(profile.targetWeightKg, metric)}
                hint={`${round(Math.abs(profile.weightKg - profile.targetWeightKg), 1)} kg to go`}
              />
              <Metric icon={<Activity className="h-4 w-4" />} label="Activity" value={ACTIVITY_LABELS[profile.activityLevel]} hint="daily lifestyle" />
              <Metric
                icon={<MapPin className="h-4 w-4" />}
                label="Training at"
                value={LOCATION_LABELS[profile.location]}
                hint={profile.location === 'gym' ? 'Full equipment' : 'Minimal setup'}
              />
            </div>

            <div className="mt-5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Goal progress</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {formatWeight(startWeight, metric)} → {formatWeight(profile.targetWeightKg, metric)}
                  </p>
                </div>
                <span className="font-display text-lg font-bold text-volt-300">{goalProgress}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-volt-400 to-mint-400 shadow-[0_0_12px_rgba(182,255,59,0.35)] transition-all duration-700"
                  style={{ width: `${goalProgress}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-600">
                <span>Start</span>
                <span>{round(remainingDelta, 1)} kg remaining</span>
                <span>Target</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <CardHeader
              title="Training preferences"
              description="Controls how the plan builder structures your week"
              icon={<Dumbbell className="h-4 w-4" />}
              action={
                <button
                  onClick={() => setEditOpen(true)}
                  className="flex items-center gap-1 text-[10px] font-semibold text-volt-400 hover:text-volt-300"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
              }
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Preference label="Experience" value={LEVEL_LABELS[profile.fitnessLevel]} icon={<Zap className="h-3.5 w-3.5" />} />
              <Preference
                label="Location"
                value={LOCATION_LABELS[profile.location]}
                icon={profile.location === 'gym' ? <Building2 className="h-3.5 w-3.5" /> : <Home className="h-3.5 w-3.5" />}
              />
              <Preference label="Nutrition style" value={DIET_LABELS[profile.dietaryPreference]} icon={<Utensils className="h-3.5 w-3.5" />} />
            </div>
            <div className="mt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Equipment access</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {profile.equipment.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold text-slate-300"
                  >
                    {EQUIPMENT.find((option) => option.value === item)?.label ?? item}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-4">
              <Link to="/planner">
                <Button size="sm" variant="outline" icon={<Sparkles className="h-3.5 w-3.5" />}>
                  Regenerate plan
                </Button>
              </Link>
              {!profile.onboarded && (
                <Link to="/onboarding">
                  <Button size="sm" variant="secondary">
                    Finish onboarding
                  </Button>
                </Link>
              )}
            </div>
          </GlassCard>
        </div>

        <div className="space-y-4">
          <GlassCard>
            <CardHeader
              title="Daily targets"
              description="Calculated from your latest profile"
              icon={<Target className="h-4 w-4" />}
            />
            <div className="mt-4 flex items-center gap-4">
              <ProgressRing value={100} size={110} strokeWidth={8} tone="volt" trackOpacity={0.06}>
                <span className="font-display text-lg font-bold leading-none text-white">{targets.calories.toLocaleString('en-US')}</span>
                <span className="mt-0.5 text-[8px] uppercase tracking-[0.16em] text-slate-600">kcal / day</span>
              </ProgressRing>
              <div className="min-w-0 flex-1 space-y-2.5">
                <MacroBar label="Protein" value={targets.protein} target={targets.protein} color="volt" />
                <MacroBar label="Carbs" value={targets.carbs} target={targets.carbs} color="sky" />
                <MacroBar label="Fat" value={targets.fat} target={targets.fat} color="amber" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl border border-sky-400/15 bg-sky-400/[0.05] px-3 py-2.5">
              <span className="flex items-center gap-2 text-[11px] font-semibold text-sky-300">
                <Droplets className="h-3.5 w-3.5" /> Water target
              </span>
              <span className="text-xs font-bold text-white">{targets.waterMl.toLocaleString('en-US')} ml</span>
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-slate-600">
              Estimates use the Mifflin-St Jeor equation, your activity level and training goal. Adjust based on 2–3 weeks of real trend data.
            </p>
          </GlassCard>

          <GlassCard>
            <CardHeader title="Milestones" description="What you have built so far" icon={<Award className="h-4 w-4" />} />
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Milestone icon={<Dumbbell className="h-4 w-4" />} value={totalSessions} label="Sessions logged" />
              <Milestone icon={<Flame className="h-4 w-4" />} value={streak} label="Day streak" />
              <Milestone icon={<Trophy className="h-4 w-4" />} value={data.personalRecords.length} label="Personal records" />
              <Milestone icon={<Utensils className="h-4 w-4" />} value={data.meals.length} label="Meals logged" />
            </div>
            <div className="mt-4 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Recent PRs</p>
              {latestPRs.length > 0 ? (
                latestPRs.map((record) => (
                  <div key={record.id} className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
                    <span className="truncate text-[11px] font-medium text-slate-300">{record.exercise}</span>
                    <span className="shrink-0 text-[11px] font-bold text-volt-300">
                      {record.value} {record.unit}
                    </span>
                  </div>
                ))
              ) : (
                <Link to="/progress" className="block text-[11px] text-slate-500 transition hover:text-volt-300">
                  No PRs yet — add your first on the progress page.
                </Link>
              )}
            </div>
          </GlassCard>
        </div>
      </div>

      <GlassCard>
        <CardHeader
          title="Your goals"
          description="The plan prioritizes your primary goal and supports the second"
          icon={<Target className="h-4 w-4" />}
        />
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {GOALS.map((goal) => {
            const active = profile.goals.includes(goal);
            return (
              <div
                key={goal}
                className={cn(
                  'rounded-xl border px-3 py-3 transition',
                  active
                    ? 'border-volt-400/25 bg-volt-400/[0.06]'
                    : 'border-white/[0.05] bg-white/[0.015] opacity-60',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className={cn('text-xs font-semibold', active ? 'text-white' : 'text-slate-400')}>
                    {GOAL_LABELS[goal]}
                  </span>
                  {active && <Check className="h-3.5 w-3.5 text-volt-400" />}
                </div>
                <p className="mt-1 text-[10px] text-slate-500">
                  {active ? (profile.goals[0] === goal ? 'Primary focus' : 'Supporting goal') : 'Not active'}
                </p>
              </div>
            );
          })}
        </div>
      </GlassCard>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit fitness profile"
        description="Updating body stats recalculates your calorie and macro targets."
        size="lg"
        icon={<Pencil className="h-4 w-4" />}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={saveProfile} icon={<Check className="h-3.5 w-3.5" />}>
              Save changes
            </Button>
          </>
        }
      >
        {draft && (
          <div className="space-y-6">
            <section className="space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Identity & body</p>
              <Input label="Full name" value={draft.fullName} onChange={(event) => update('fullName', event.target.value)} />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Input
                  label="Age"
                  type="number"
                  min={13}
                  max={90}
                  value={draft.age}
                  onChange={(event) => update('age', Number(event.target.value))}
                />
                <Input
                  label="Height (cm)"
                  type="number"
                  min={120}
                  max={230}
                  value={draft.heightCm}
                  onChange={(event) => update('heightCm', Number(event.target.value))}
                />
                <Input
                  label="Weight (kg)"
                  type="number"
                  min={35}
                  max={250}
                  step={0.1}
                  value={draft.weightKg}
                  onChange={(event) => update('weightKg', Number(event.target.value))}
                />
                <Input
                  label="Target (kg)"
                  type="number"
                  min={35}
                  max={250}
                  step={0.1}
                  value={draft.targetWeightKg}
                  onChange={(event) => update('targetWeightKg', Number(event.target.value))}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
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
                <Select
                  label="Daily activity"
                  value={draft.activityLevel}
                  onChange={(event) => update('activityLevel', event.target.value as ActivityLevel)}
                  options={Object.entries(ACTIVITY_LABELS).map(([value, label]) => ({ value, label }))}
                />
              </div>
            </section>

            <section className="space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Goals & training</p>
              <div>
                <p className="form-label">Goals <span className="normal-case tracking-normal text-slate-600">(pick up to 2)</span></p>
                <div className="flex flex-wrap gap-1.5">
                  {GOALS.map((goal) => (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleGoal(goal)}
                      className={cn(
                        'rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition',
                        draft.goals.includes(goal)
                          ? 'border-volt-400/40 bg-volt-400/10 text-volt-300'
                          : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-white',
                      )}
                    >
                      {GOAL_LABELS[goal]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Select
                  label="Experience"
                  value={draft.fitnessLevel}
                  onChange={(event) => update('fitnessLevel', event.target.value as FitnessLevel)}
                  options={Object.entries(LEVEL_LABELS).map(([value, label]) => ({ value, label }))}
                />
                <Select
                  label="Location"
                  value={draft.location}
                  onChange={(event) => update('location', event.target.value as WorkoutLocation)}
                  options={Object.entries(LOCATION_LABELS).map(([value, label]) => ({ value, label }))}
                />
                <Select
                  label="Sessions / week"
                  value={String(draft.weeklyGoal)}
                  onChange={(event) => update('weeklyGoal', Number(event.target.value))}
                  options={[1, 2, 3, 4, 5, 6, 7].map((value) => ({ value: String(value), label: `${value} days` }))}
                />
              </div>
              <Select
                label="Nutrition style"
                value={draft.dietaryPreference}
                onChange={(event) => update('dietaryPreference', event.target.value as DietPreference)}
                options={Object.entries(DIET_LABELS).map(([value, label]) => ({ value, label }))}
              />
              <div>
                <p className="form-label">Equipment</p>
                <div className="flex flex-wrap gap-1.5">
                  {EQUIPMENT.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => toggleEquipment(item.value)}
                      className={cn(
                        'rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition',
                        draft.equipment.includes(item.value)
                          ? 'border-mint-400/35 bg-mint-400/[0.08] text-mint-300'
                          : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-white',
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </Modal>
    </div>
  );
}

function HeaderStat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="min-w-[76px] rounded-xl border border-white/[0.07] bg-ink-900/40 px-3 py-2 text-center">
      <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate-600">{label}</p>
      <p className="mt-0.5 truncate text-sm font-bold text-white">{value}</p>
      <p className="truncate text-[9px] text-slate-500">{hint}</p>
    </div>
  );
}

function Metric({ icon, label, value, hint }: { icon: ReactNode; label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <div className="flex items-center gap-1.5 text-slate-500">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-[0.12em]">{label}</span>
      </div>
      <p className="mt-2 truncate text-sm font-bold text-white">{value}</p>
      <p className="mt-0.5 truncate text-[10px] text-slate-500">{hint}</p>
    </div>
  );
}

function Preference({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
      <span className="text-slate-500">{icon}</span>
      <div>
        <p className="text-[9px] uppercase tracking-[0.12em] text-slate-600">{label}</p>
        <p className="mt-0.5 text-[11px] font-semibold text-slate-200">{value}</p>
      </div>
    </div>
  );
}

function Milestone({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <span className="text-volt-400">{icon}</span>
      <p className="mt-2 font-display text-lg font-bold leading-none text-white">{value}</p>
      <p className="mt-1 text-[9px] text-slate-500">{label}</p>
    </div>
  );
}
