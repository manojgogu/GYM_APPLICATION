import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { PageHeader } from '@/components/fitness/PageHeader';
import { GlassCard, CardHeader } from '@/components/fitness/Card';
import { Button } from '@/components/fitness/Button';
import { StatTile } from '@/components/fitness/StatTile';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { CustomWorkoutModal } from '@/components/fitness/CustomWorkoutModal';
import { WorkoutDetailModal } from '@/components/fitness/WorkoutDetailModal';
import type { PlannedWorkout } from '@/types/fitness';
import {
  addDays,
  cn,
  formatLongDate,
  formatRelativeDay,
  formatShortDate,
  fromISODate,
  startOfWeek,
  todayISO,
  toISODate,
  weekdayShort,
} from '@/utils/fitness';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function SchedulerPage() {
  const { data, toggleWorkoutComplete, removePlannedWorkout } = useFitnessData();
  const toast = useFitnessToast();
  const today = todayISO();
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(today);
  const [customOpen, setCustomOpen] = useState(false);
  const [detailWorkout, setDetailWorkout] = useState<PlannedWorkout | null>(null);

  const workoutsByDate = useMemo(() => {
    const map = new Map<string, PlannedWorkout[]>();
    data?.plannedWorkouts.forEach((workout) => {
      const list = map.get(workout.date) ?? [];
      list.push(workout);
      map.set(workout.date, list);
    });
    return map;
  }, [data]);

  const calendarDays = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = new Date(first);
    const offset = (first.getDay() + 6) % 7;
    start.setDate(first.getDate() - offset);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const iso = toISODate(date);
      return {
        date: iso,
        day: date.getDate(),
        inMonth: date.getMonth() === month.getMonth(),
        isToday: iso === today,
      };
    });
  }, [month, today]);

  if (!data) return null;

  const weekStart = startOfWeek(today);
  const next7 = Array.from({ length: 7 }, (_, index) => addDays(today, index));
  const nextWeekWorkouts = data.plannedWorkouts.filter((workout) => next7.includes(workout.date));
  const plannedSessions = nextWeekWorkouts.filter((workout) => !workout.title.startsWith('Rest'));
  const restDays = nextWeekWorkouts.filter((workout) => workout.title.startsWith('Rest'));
  const completedThisWeek = data.workoutLogs.filter((log) => log.date >= weekStart && log.date <= today).length;
  const nextSession = data.plannedWorkouts
    .filter((workout) => workout.date >= today && !workout.completed && !workout.title.startsWith('Rest'))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const selectedWorkouts = (workoutsByDate.get(selectedDate) ?? []).sort((a, b) =>
    a.title.localeCompare(b.title),
  );
  const upcoming = data.plannedWorkouts
    .filter((workout) => workout.date >= today && !workout.title.startsWith('Rest'))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const monthLabel = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const changeMonth = (delta: number) => {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  };

  const goToday = () => {
    const now = new Date();
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(today);
  };

  const selectDay = (date: string, inMonth: boolean) => {
    setSelectedDate(date);
    if (!inMonth) {
      const parsed = fromISODate(date);
      setMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
    }
  };

  const completeWorkout = (workout: PlannedWorkout) => {
    toggleWorkoutComplete(workout.id);
    toast.success(workout.completed ? `${workout.title} marked incomplete.` : `${workout.title} completed.`);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Plan the work"
        title="Workout schedule"
        description="See your training month at a glance, protect recovery days and adjust sessions as life moves."
        actions={
          <>
            <Link to="/planner">
              <Button variant="secondary" size="sm" icon={<Sparkles className="h-3.5 w-3.5" />}>
                Plan a week
              </Button>
            </Link>
            <Button size="sm" onClick={() => setCustomOpen(true)} icon={<Plus className="h-3.5 w-3.5" />}>
              Add workout
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Next 7 days"
          value={plannedSessions.length}
          suffix=" sessions"
          hint={`${nextWeekWorkouts.length} calendar entries`}
          icon={<CalendarDays className="h-5 w-5" />}
          tone="volt"
          index={0}
        />
        <StatTile
          label="Completed this week"
          value={completedThisWeek}
          suffix={` / ${data.profile.weeklyGoal}`}
          hint={`${Math.max(0, data.profile.weeklyGoal - completedThisWeek)} to weekly goal`}
          icon={<Check className="h-5 w-5" />}
          tone="mint"
          index={1}
        />
        <StatTile
          label="Next session"
          value={nextSession ? formatRelativeDay(nextSession.date) : '—'}
          hint={nextSession?.title ?? 'Nothing scheduled yet'}
          icon={<Target className="h-5 w-5" />}
          tone="sky"
          index={2}
          animate={false}
        />
        <StatTile
          label="Recovery days"
          value={restDays.length}
          suffix=" days"
          hint="Programmed rest in next 7"
          icon={<Clock className="h-5 w-5" />}
          tone="amber"
          index={3}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassCard className="xl:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-white">{monthLabel}</h3>
              <p className="text-[10px] text-slate-500">Select a day to review or add a session</p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={goToday}>
                Today
              </Button>
              <button
                onClick={() => changeMonth(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-slate-400 transition hover:border-white/15 hover:text-white"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => changeMonth(1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-slate-400 transition hover:border-white/15 hover:text-white"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => (
              <div key={day} className="pb-1 text-center text-[9px] font-bold uppercase tracking-[0.14em] text-slate-600">
                {day}
              </div>
            ))}
            {calendarDays.map((day) => {
              const workouts = workoutsByDate.get(day.date) ?? [];
              const hasWorkout = workouts.length > 0;
              const allCompleted = hasWorkout && workouts.every((workout) => workout.completed);
              const isRest = hasWorkout && workouts.every((workout) => workout.title.startsWith('Rest'));
              const selected = selectedDate === day.date;
              return (
                <button
                  key={day.date}
                  onClick={() => selectDay(day.date, day.inMonth)}
                  aria-label={`${formatLongDate(day.date)}${hasWorkout ? `, ${workouts.length} workout${workouts.length === 1 ? '' : 's'}` : ', no workouts'}`}
                  className={cn(
                    'relative flex min-h-[58px] flex-col rounded-lg border p-1.5 text-left transition sm:min-h-[82px] sm:p-2',
                    selected
                      ? 'border-volt-400/45 bg-volt-400/[0.08]'
                      : day.isToday
                        ? 'border-mint-400/30 bg-mint-400/[0.035]'
                        : 'border-white/[0.05] bg-white/[0.015] hover:border-white/15 hover:bg-white/[0.035]',
                    !day.inMonth && 'opacity-35',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold',
                      day.isToday ? 'bg-mint-400 text-ink-950' : selected ? 'text-volt-300' : 'text-slate-400',
                    )}
                  >
                    {day.day}
                  </span>
                  {hasWorkout && (
                    <>
                      <div className="mt-auto flex flex-wrap gap-0.5 pt-1.5">
                        {workouts.slice(0, 3).map((workout) => (
                          <span
                            key={workout.id}
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              workout.completed
                                ? 'bg-mint-400'
                                : workout.title.startsWith('Rest')
                                  ? 'bg-slate-600'
                                  : workout.source === 'custom'
                                    ? 'bg-sky-400'
                                    : 'bg-volt-400',
                            )}
                          />
                        ))}
                        {workouts.length > 3 && <span className="text-[7px] text-slate-600">+{workouts.length - 3}</span>}
                      </div>
                      <p className="mt-1 hidden truncate text-[8px] font-semibold leading-tight text-slate-400 md:block">
                        {allCompleted ? 'Done · ' : ''}
                        {isRest ? 'Rest' : workouts[0].title}
                      </p>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/[0.06] pt-3 text-[9px] text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-volt-400" /> Planned</span>
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-mint-400" /> Completed</span>
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-sky-400" /> Custom</span>
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-slate-600" /> Recovery</span>
          </div>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-volt-400">
                  {selectedDate === today ? 'Today' : 'Selected day'}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-bold text-white">{formatLongDate(selectedDate)}</h3>
                <p className="text-[10px] text-slate-500">
                  {selectedWorkouts.length > 0
                    ? `${selectedWorkouts.length} workout${selectedWorkouts.length === 1 ? '' : 's'} planned`
                    : 'Nothing planned yet'}
                </p>
              </div>
              <button
                onClick={() => setCustomOpen(true)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition hover:border-volt-400/40 hover:text-volt-300"
                aria-label="Add workout on selected day"
              >
                <CalendarPlus className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {selectedWorkouts.length > 0 ? (
                selectedWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    className={cn(
                      'rounded-xl border p-3 transition',
                      workout.completed
                        ? 'border-mint-400/20 bg-mint-400/[0.04]'
                        : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15',
                    )}
                  >
                    <button onClick={() => setDetailWorkout(workout)} className="w-full text-left">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-white">{workout.title}</p>
                        <StatusBadge tone={workout.completed ? 'mint' : workout.title.startsWith('Rest') ? 'slate' : 'volt'}>
                          {workout.completed ? 'Done' : workout.title.startsWith('Rest') ? 'Recovery' : workout.source === 'custom' ? 'Custom' : 'Planned'}
                        </StatusBadge>
                      </div>
                      <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{workout.focus}</p>
                      <div className="mt-2 flex items-center gap-3 text-[9px] text-slate-600">
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {workout.durationMin} min</span>
                        {!workout.title.startsWith('Rest') && (
                          <span className="flex items-center gap-1"><Dumbbell className="h-3 w-3" /> {workout.exercises.length} exercises</span>
                        )}
                      </div>
                    </button>
                    {!workout.title.startsWith('Rest') && (
                      <div className="mt-2.5 flex items-center gap-1.5 border-t border-white/[0.05] pt-2.5">
                        <button
                          onClick={() => completeWorkout(workout)}
                          className={cn(
                            'flex items-center gap-1 rounded-md border px-2 py-1 text-[9px] font-bold transition',
                            workout.completed
                              ? 'border-mint-400/25 bg-mint-400/[0.08] text-mint-300'
                              : 'border-white/10 text-slate-400 hover:border-volt-400/40 hover:text-volt-300',
                          )}
                        >
                          <Check className="h-3 w-3" /> {workout.completed ? 'Undo' : 'Complete'}
                        </button>
                        <button
                          onClick={() => setDetailWorkout(workout)}
                          className="rounded-md border border-white/10 px-2 py-1 text-[9px] font-bold text-slate-400 transition hover:border-white/20 hover:text-white"
                        >
                          Details
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <button
                  onClick={() => setCustomOpen(true)}
                  className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-7 text-center transition hover:border-volt-400/30 hover:bg-volt-400/[0.02]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-volt-400/20 bg-volt-400/[0.06] text-volt-400">
                    <Plus className="h-4 w-4" />
                  </span>
                  <span className="mt-2 text-xs font-semibold text-white">Add a workout</span>
                  <span className="mt-0.5 text-[10px] text-slate-500">Build a custom session for this day</span>
                </button>
              )}
            </div>
          </GlassCard>

          <GlassCard>
            <CardHeader
              title="Coming up"
              description="Chronological upcoming sessions"
              icon={<CalendarDays className="h-4 w-4" />}
              action={
                <Link to="/planner" className="text-[10px] font-semibold text-volt-400 hover:text-volt-300">
                  Planner
                </Link>
              }
            />
            <div className="mt-3 space-y-1.5">
              {upcoming.length > 0 ? (
                upcoming.map((workout) => (
                  <button
                    key={workout.id}
                    onClick={() => setDetailWorkout(workout)}
                    className="flex w-full items-center gap-2.5 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2 text-left transition hover:border-white/15 hover:bg-white/[0.04]"
                  >
                    <span className="flex h-8 w-8 shrink-0 flex-col items-center justify-center rounded-md border border-white/[0.07] bg-ink-900">
                      <span className="text-[7px] font-bold uppercase text-slate-600">{weekdayShort(workout.date)}</span>
                      <span className="text-[10px] font-bold leading-none text-white">{formatShortDate(workout.date).split(' ')[1]}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] font-semibold text-slate-200">{workout.title}</span>
                      <span className="block truncate text-[9px] text-slate-600">
                        {formatRelativeDay(workout.date)} · {workout.durationMin} min
                      </span>
                    </span>
                    {workout.completed ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-mint-400" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-700" />
                    )}
                  </button>
                ))
              ) : (
                <p className="rounded-lg border border-dashed border-white/10 px-3 py-6 text-center text-[10px] text-slate-500">
                  No upcoming sessions. Generate a plan to fill your calendar.
                </p>
              )}
            </div>
            <Link to="/planner" className="mt-3 block">
              <Button fullWidth size="sm" variant="outline" icon={<Sparkles className="h-3.5 w-3.5" />}>
                Generate a new week
              </Button>
            </Link>
          </GlassCard>
        </div>
      </div>

      <CustomWorkoutModal open={customOpen} onClose={() => setCustomOpen(false)} initialDate={selectedDate} />
      <WorkoutDetailModal
        workout={detailWorkout}
        onClose={() => setDetailWorkout(null)}
        onRemove={(id) => {
          removePlannedWorkout(id);
        }}
      />
    </div>
  );
}
