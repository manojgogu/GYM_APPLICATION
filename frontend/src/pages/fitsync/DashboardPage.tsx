import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Apple,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Play,
  Plus,
  Scale,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Utensils,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessAuth } from '@/context/FitnessAuthContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { generateCoachInsights, weeklySummary } from '@/services/coachEngine';
import { IMAGES } from '@/services/media';
import type { PlannedWorkout } from '@/types/fitness';
import {
  addDays,
  formatLongDate,
  formatNumber,
  formatRelativeDay,
  formatShortDate,
  formatWeight,
  greeting,
  lastNDays,
  pct,
  round,
  startOfWeek,
  todayISO,
  weekdayShort,
} from '@/utils/fitness';
import { PageHeader } from '@/components/fitness/PageHeader';
import { GlassCard, CardHeader } from '@/components/fitness/Card';
import { StatTile } from '@/components/fitness/StatTile';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { ProgressRing } from '@/components/fitness/ProgressRing';
import { MacroBar } from '@/components/fitness/MacroBar';
import { Button } from '@/components/fitness/Button';
import { ChartTooltip } from '@/components/fitness/ChartTooltip';
import { MealLogModal } from '@/components/fitness/MealLogModal';
import { WorkoutDetailModal } from '@/components/fitness/WorkoutDetailModal';
import { EmptyState } from '@/components/fitness/EmptyState';
import { cn } from '@/utils/fitness';

export default function DashboardPage() {
  const { user } = useFitnessAuth();
  const { data, addWater, toggleWorkoutComplete } = useFitnessData();
  const toast = useFitnessToast();
  const [mealOpen, setMealOpen] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<PlannedWorkout | null>(null);

  const today = todayISO();
  const days = lastNDays(7);

  const computed = useMemo(() => {
    if (!data) return null;
    const todayMeals = data.meals
      .filter((meal) => meal.date === today)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const consumed = todayMeals.reduce(
      (totals, meal) => ({
        calories: totals.calories + meal.calories,
        protein: totals.protein + meal.protein,
        carbs: totals.carbs + meal.carbs,
        fat: totals.fat + meal.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );
    const summary = weeklySummary(data);
    const insight = generateCoachInsights(data)[0];
    const todayWorkout =
      data.plannedWorkouts.find((workout) => workout.date === today) ??
      data.plannedWorkouts.find((workout) => workout.date > today) ??
      null;
    const upcoming = data.plannedWorkouts
      .filter((workout) => workout.date > today && !workout.title.startsWith('Rest'))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 3);
    const weightData = data.weightEntries.slice(-10).map((entry) => ({
      date: formatShortDate(entry.date),
      weight: entry.weightKg,
    }));
    const activityData = days.map((date) => {
      const logs = data.workoutLogs.filter((log) => log.date === date);
      return {
        date,
        day: weekdayShort(date),
        burned: logs.reduce((sum, log) => sum + log.caloriesBurned, 0),
        sessions: logs.length,
        isToday: date === today,
      };
    });
    const weekStart = startOfWeek(today);
    const weekSessions = data.workoutLogs.filter((log) => log.date >= weekStart && log.date <= today).length;
    const firstWeight = data.weightEntries[0];
    const latestWeight = data.weightEntries[data.weightEntries.length - 1];
    const weightChange =
      firstWeight && latestWeight ? round(latestWeight.weightKg - firstWeight.weightKg, 1) : null;
    const water = data.waterByDate[today] ?? 0;
    const completedToday = data.plannedWorkouts.some(
      (workout) => workout.date === today && workout.completed,
    );

    return {
      todayMeals,
      consumed,
      remaining: Math.max(0, data.targets.calories - consumed.calories),
      summary,
      insight,
      todayWorkout,
      upcoming,
      weightData,
      activityData,
      weekSessions,
      latestWeight: latestWeight?.weightKg ?? data.profile.weightKg,
      weightChange,
      water,
      completedToday,
    };
  }, [data, days, today]);

  if (!data || !computed) return null;

  const {
    todayMeals,
    consumed,
    remaining,
    summary,
    insight,
    todayWorkout,
    upcoming,
    weightData,
    activityData,
    weekSessions,
    latestWeight,
    weightChange,
    water,
    completedToday,
  } = computed;
  const firstName = (data.profile.fullName || user?.name || 'Athlete').split(' ')[0];
  const caloriePercent = pct(consumed.calories, data.targets.calories);
  const waterPercent = pct(water, data.targets.waterMl);
  const pounds = data.settings.units === 'imperial';

  const logWater = (amount: number) => {
    addWater(amount);
    toast.success(`${amount} ml water logged.`);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow={formatLongDate(today)}
        title={
          <span className="flex flex-wrap items-center gap-2">
            {greeting()}, {firstName}
            <span className="inline-block origin-[70%_70%] animate-[wave_2.2s_ease-in-out_0.6s_1]">👋</span>
          </span>
        }
        description="Here is the signal from your training and nutrition. Small, consistent actions win the week."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<Utensils className="h-3.5 w-3.5" />} onClick={() => setMealOpen(true)}>
              Log meal
            </Button>
            <Link to="/coach">
              <Button size="sm" icon={<Sparkles className="h-3.5 w-3.5" />}>
                Ask coach
              </Button>
            </Link>
          </>
        }
      />

      {!data.profile.onboarded && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
              <Target className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Finish setting up your coaching profile</p>
              <p className="mt-0.5 text-xs text-slate-400">
                Add your goal, equipment and schedule so the planner can build a plan around you.
              </p>
            </div>
          </div>
          <Link to="/onboarding" className="shrink-0">
            <Button size="sm" variant="outline" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
              Complete setup
            </Button>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Calories today"
          value={consumed.calories}
          suffix=" kcal"
          hint={`${formatNumber(remaining)} kcal remaining`}
          icon={<Flame className="h-5 w-5" />}
          tone="volt"
          trend={{
            value: `${caloriePercent}% of target`,
            direction: caloriePercent > 105 ? 'up' : caloriePercent > 60 ? 'flat' : 'down',
            positive: caloriePercent <= 105 && caloriePercent >= 60,
          }}
          index={0}
        />
        <StatTile
          label="Protein today"
          value={round(consumed.protein)}
          suffix=" g"
          hint={`${data.targets.protein} g daily target`}
          icon={<Zap className="h-5 w-5" />}
          tone="mint"
          trend={{
            value: `${Math.max(0, Math.round(data.targets.protein - consumed.protein))} g to go`,
            direction: consumed.protein >= data.targets.protein ? 'up' : 'flat',
            positive: consumed.protein >= data.targets.protein * 0.8,
          }}
          index={1}
        />
        <StatTile
          label="Sessions this week"
          value={weekSessions}
          suffix={` / ${data.profile.weeklyGoal}`}
          hint={`${summary.burned.toLocaleString('en-US')} kcal burned`}
          icon={<Dumbbell className="h-5 w-5" />}
          tone="sky"
          trend={{
            value: `${summary.streakDays} day streak`,
            direction: summary.streakDays > 0 ? 'up' : 'flat',
            positive: summary.streakDays > 0,
          }}
          index={2}
        />
        <StatTile
          label="Current weight"
          value={pounds ? round(latestWeight * 2.20462, 1) : latestWeight}
          suffix={pounds ? ' lb' : ' kg'}
          decimals={1}
          hint={`Target ${formatWeight(data.profile.targetWeightKg, !pounds)}`}
          icon={<Scale className="h-5 w-5" />}
          tone="amber"
          trend={
            weightChange === null
              ? undefined
              : {
                  value: `${Math.abs(weightChange)} kg logged`,
                  direction: weightChange < 0 ? 'down' : weightChange > 0 ? 'up' : 'flat',
                  positive:
                    data.profile.goals[0] === 'lose_weight' ? weightChange <= 0 : weightChange >= 0,
                }
          }
          index={3}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <GlassCard>
            <CardHeader
              title="Today's fuel"
              description={`${todayMeals.length} meal${todayMeals.length === 1 ? '' : 's'} logged · ${formatNumber(consumed.calories)} of ${formatNumber(data.targets.calories)} kcal`}
              icon={<Apple className="h-4 w-4" />}
              action={
                <Button size="sm" variant="secondary" onClick={() => setMealOpen(true)} icon={<Plus className="h-3.5 w-3.5" />}>
                  Add food
                </Button>
              }
            />

            <div className="mt-5 grid items-center gap-6 sm:grid-cols-[auto_1fr]">
              <div className="flex justify-center sm:justify-start">
                <ProgressRing
                  value={caloriePercent}
                  size={156}
                  strokeWidth={11}
                  tone={caloriePercent > 100 ? 'amber' : 'volt'}
                  trackOpacity={0.07}
                >
                  <span className="font-display text-[1.7rem] font-bold leading-none text-white">
                    {formatNumber(remaining)}
                  </span>
                  <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    kcal left
                  </span>
                  <span className="mt-1.5 text-[10px] text-slate-500">{caloriePercent}% of goal</span>
                </ProgressRing>
              </div>

              <div className="space-y-3.5">
                <MacroBar label="Protein" value={consumed.protein} target={data.targets.protein} color="volt" />
                <MacroBar label="Carbs" value={consumed.carbs} target={data.targets.carbs} color="sky" />
                <MacroBar label="Fat" value={consumed.fat} target={data.targets.fat} color="amber" />
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                      <Droplets className="h-3.5 w-3.5 text-sky-400" /> Water
                    </span>
                    <span className="text-[11px] tabular-nums text-slate-500">
                      <span className="font-semibold text-slate-200">{formatNumber(water)}</span> /{' '}
                      {formatNumber(data.targets.waterMl)} ml
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-500"
                        style={{ width: `${waterPercent}%` }}
                      />
                    </div>
                    <button
                      onClick={() => logWater(250)}
                      className="rounded-md border border-white/10 px-1.5 py-0.5 text-[9px] font-bold text-slate-400 transition hover:border-sky-400/40 hover:text-sky-300"
                    >
                      +250
                    </button>
                    <button
                      onClick={() => logWater(500)}
                      className="rounded-md border border-white/10 px-1.5 py-0.5 text-[9px] font-bold text-slate-400 transition hover:border-sky-400/40 hover:text-sky-300"
                    >
                      +500
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-white/[0.06] pt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Latest meals</p>
                <Link to="/nutrition" className="flex items-center gap-0.5 text-[10px] font-semibold text-volt-400 hover:text-volt-300">
                  Nutrition <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
              {todayMeals.length > 0 ? (
                <div className="grid gap-1.5 sm:grid-cols-3">
                  {todayMeals.slice(0, 3).map((meal) => (
                    <div key={meal.id} className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-semibold text-slate-300">{meal.name}</p>
                        <p className="text-[9px] capitalize text-slate-600">{meal.mealType}</p>
                      </div>
                      <span className="shrink-0 text-[11px] font-bold text-white">{meal.calories}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <button
                  onClick={() => setMealOpen(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-4 text-xs text-slate-500 transition hover:border-volt-400/30 hover:text-volt-300"
                >
                  <Utensils className="h-3.5 w-3.5" /> Nothing logged yet — add your first meal
                </button>
              )}
            </div>
          </GlassCard>

          <GlassCard>
            <CardHeader
              title="Training activity"
              description="Calories burned over the last 7 days"
              icon={<Activity className="h-4 w-4" />}
              action={
                <div className="text-right">
                  <p className="font-display text-lg font-bold text-white">{summary.burned.toLocaleString('en-US')}</p>
                  <p className="-mt-0.5 text-[9px] uppercase tracking-[0.14em] text-slate-600">kcal this week</p>
                </div>
              }
            />
            <div className="mt-4 h-[184px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData} margin={{ top: 4, right: 4, bottom: 0, left: -18 }} barCategoryGap="28%">
                  <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.055)" strokeDasharray="3 5" />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#475569', fontSize: 9 }}
                    width={34}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.035)', radius: 6 }}
                    content={<ChartTooltip unit="kcal" labelPrefix="Burn" />}
                  />
                  <Bar dataKey="burned" name="Calories burned" radius={[5, 5, 2, 2]}>
                    {activityData.map((entry) => (
                      <Cell
                        key={entry.date}
                        fill={entry.isToday ? '#b6ff3b' : entry.burned > 0 ? 'rgba(63,240,179,0.55)' : 'rgba(255,255,255,0.07)'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3">
              {[
                { label: 'Sessions', value: `${summary.sessions}/${summary.target}` },
                { label: 'Avg. session', value: `${summary.sessions ? Math.round(activityData.reduce((sum, day) => sum + (day.sessions ? 45 : 0), 0) / summary.sessions) : 0} min` },
                { label: 'Avg. daily burn', value: `${Math.round(summary.burned / 7)} kcal` },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[9px] uppercase tracking-[0.14em] text-slate-600">{item.label}</p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-200">{item.value}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        <div className="space-y-4">
          <GlassCard padded={false} className="overflow-hidden">
            <div className="relative h-32">
              <img src={IMAGES.lifting} alt="" className="h-full w-full object-cover opacity-70" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-850 via-ink-850/40 to-transparent" />
              <div className="absolute left-4 top-4">
                <StatusBadge tone={completedToday ? 'mint' : 'volt'} dot>
                  {completedToday ? 'Completed today' : 'Up next'}
                </StatusBadge>
              </div>
              <div className="absolute bottom-3 left-4 right-4">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-volt-300">
                  {todayWorkout ? formatRelativeDay(todayWorkout.date) : 'No session'}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-bold leading-tight text-white">
                  {todayWorkout?.title ?? 'Build your first plan'}
                </h3>
              </div>
            </div>
            <div className="p-4 sm:p-5">
              {todayWorkout ? (
                <>
                  <p className="text-[11px] leading-relaxed text-slate-500">{todayWorkout.focus}</p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {[
                      { icon: <Clock className="h-3 w-3" />, value: `${todayWorkout.durationMin}m` },
                      { icon: <Dumbbell className="h-3 w-3" />, value: `${todayWorkout.exercises.length} ex` },
                      { icon: <Flame className="h-3 w-3" />, value: `${Math.round(todayWorkout.durationMin * 6.2)}` },
                    ].map((item, index) => (
                      <div key={index} className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-1.5 text-center">
                        <span className="inline-flex text-slate-500">{item.icon}</span>
                        <p className="mt-0.5 text-[10px] font-semibold text-slate-300">{item.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 space-y-1">
                    {todayWorkout.exercises.slice(0, 2).map((exercise) => (
                      <p key={exercise.exerciseId} className="truncate text-[10px] text-slate-500">
                        <span className="mr-1 text-slate-700">•</span>
                        {exercise.name} · {exercise.sets}×{exercise.reps}
                      </p>
                    ))}
                  </div>
                  <Button
                    fullWidth
                    size="sm"
                    className="mt-4"
                    icon={completedToday ? <Check className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    onClick={() => setSelectedWorkout(todayWorkout)}
                  >
                    {completedToday ? 'View session' : 'Start workout'}
                  </Button>
                </>
              ) : (
                <Link to="/planner">
                  <Button fullWidth size="sm" icon={<Sparkles className="h-3.5 w-3.5" />}>
                    Generate a plan
                  </Button>
                </Link>
              )}
            </div>
          </GlassCard>

          <GlassCard>
            <CardHeader
              title="Weight trend"
              description={weightData.length > 1 ? 'Recent logged entries' : 'Start logging weekly'}
              icon={<Scale className="h-4 w-4" />}
              action={
                <Link to="/progress" className="text-[10px] font-semibold text-volt-400 hover:text-volt-300">
                  Details
                </Link>
              }
            />
            <div className="mt-3 flex items-end justify-between">
              <div>
                <p className="font-display text-2xl font-bold leading-none text-white">
                  {formatWeight(latestWeight, !pounds)}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Target {formatWeight(data.profile.targetWeightKg, !pounds)}
                </p>
              </div>
              {weightChange !== null && (
                <span
                  className={cn(
                    'flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold',
                    weightChange < 0
                      ? 'border-mint-400/20 bg-mint-400/[0.07] text-mint-300'
                      : weightChange > 0
                        ? 'border-amber-400/20 bg-amber-400/[0.07] text-amber-300'
                        : 'border-white/10 bg-white/[0.04] text-slate-400',
                  )}
                >
                  {weightChange < 0 ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
                  {weightChange > 0 ? '+' : ''}{weightChange} kg
                </span>
              )}
            </div>
            {weightData.length > 1 ? (
              <div className="mt-2 h-[82px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weightData} margin={{ top: 6, right: 2, bottom: 0, left: 2 }}>
                    <defs>
                      <linearGradient id="dashboardWeight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3ff0b3" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#3ff0b3" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Tooltip content={<ChartTooltip unit="kg" />} />
                    <Area
                      type="monotone"
                      dataKey="weight"
                      name="Weight"
                      stroke="#3ff0b3"
                      strokeWidth={2}
                      fill="url(#dashboardWeight)"
                      dot={false}
                      activeDot={{ r: 3, fill: '#3ff0b3', strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <Link
                to="/progress"
                className="mt-3 flex items-center justify-between rounded-xl border border-dashed border-white/10 px-3 py-3 text-[10px] text-slate-500 transition hover:border-volt-400/30 hover:text-volt-300"
              >
                Log another weigh-in to unlock the trend
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </GlassCard>

          <GlassCard className="relative overflow-hidden">
            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-volt-500/10 blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-volt-400/10 text-volt-300">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Coach insight</p>
                  <p className="text-[11px] font-semibold text-white">{insight.title}</p>
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-400">{insight.body}</p>
              <div className="mt-3 flex items-center justify-between">
                <Link to={insight.action?.to ?? '/coach'} className="flex items-center gap-1 text-[11px] font-semibold text-volt-400 hover:text-volt-300">
                  {insight.action?.label ?? 'Ask coach'} <ArrowRight className="h-3 w-3" />
                </Link>
                <StatusBadge tone="slate">Local engine</StatusBadge>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <CardHeader
            title="Coming up"
            description="Your next planned training sessions"
            icon={<CalendarDays className="h-4 w-4" />}
            action={
              <Link to="/schedule" className="flex items-center gap-0.5 text-[10px] font-semibold text-volt-400 hover:text-volt-300">
                Full schedule <ChevronRight className="h-3 w-3" />
              </Link>
            }
          />
          <div className="mt-4 space-y-1.5">
            {upcoming.length > 0 ? (
              upcoming.map((workout) => (
                <div
                  key={workout.id}
                  className="group flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5 transition hover:border-white/15 hover:bg-white/[0.04]"
                >
                  <button
                    onClick={() => setSelectedWorkout(workout)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border border-white/[0.07] bg-ink-900">
                      <span className="text-[8px] font-bold uppercase tracking-wide text-slate-600">
                        {weekdayShort(workout.date)}
                      </span>
                      <span className="text-xs font-bold leading-none text-white">
                        {formatShortDate(workout.date).split(' ')[1]}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-white">{workout.title}</span>
                      <span className="block truncate text-[10px] text-slate-500">
                        {workout.focus} · {workout.durationMin} min
                      </span>
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      toggleWorkoutComplete(workout.id);
                      toast.success(`${workout.title} completed.`);
                    }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 text-slate-600 transition hover:border-volt-400/50 hover:bg-volt-400/10 hover:text-volt-400"
                    aria-label={`Mark ${workout.title} complete`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-700" />
                </div>
              ))
            ) : (
              <EmptyState
                compact
                icon={<CalendarDays className="h-5 w-5" />}
                title="No upcoming sessions"
                description="Generate a fresh week of training or add a custom workout to your schedule."
                action={
                  <Link to="/planner">
                    <Button size="sm" variant="outline" icon={<Sparkles className="h-3.5 w-3.5" />}>
                      Build a plan
                    </Button>
                  </Link>
                }
              />
            )}
          </div>
        </GlassCard>

        <GlassCard>
          <CardHeader title="Your week" description={`${formatShortDate(startOfWeek(today))} – ${formatShortDate(addDays(startOfWeek(today), 6))}`} icon={<Target className="h-4 w-4" />} />
          <div className="mt-4 flex items-center gap-4">
            <ProgressRing value={pct(weekSessions, data.profile.weeklyGoal)} size={94} strokeWidth={8} tone="mint" trackOpacity={0.07}>
              <span className="font-display text-lg font-bold text-white">{weekSessions}</span>
              <span className="text-[8px] uppercase tracking-[0.16em] text-slate-600">of {data.profile.weeklyGoal}</span>
            </ProgressRing>
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500">Streak</span>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                  <Flame className="h-3 w-3" /> {summary.streakDays} days
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500">Protein avg.</span>
                <span className="text-[11px] font-semibold text-slate-200">{summary.averageProtein} g</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500">Calories avg.</span>
                <span className="text-[11px] font-semibold text-slate-200">{formatNumber(summary.averageCalories)}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link to="/analyzer">
              <Button fullWidth variant="secondary" size="sm" icon={<Activity className="h-3.5 w-3.5" />}>
                Form check
              </Button>
            </Link>
            <Link to="/nutrition">
              <Button fullWidth variant="secondary" size="sm" icon={<Apple className="h-3.5 w-3.5" />}>
                Meal plan
              </Button>
            </Link>
          </div>
        </GlassCard>
      </div>

      <MealLogModal open={mealOpen} onClose={() => setMealOpen(false)} />
      <WorkoutDetailModal workout={selectedWorkout} onClose={() => setSelectedWorkout(null)} />
    </div>
  );
}
