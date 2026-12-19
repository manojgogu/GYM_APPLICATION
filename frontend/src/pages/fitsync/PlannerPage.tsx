import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Dumbbell,
  Flame,
  Home,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { PageHeader } from '@/components/fitness/PageHeader';
import { GlassCard, CardHeader } from '@/components/fitness/Card';
import { Button } from '@/components/fitness/Button';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { SegmentedControl } from '@/components/fitness/SegmentedControl';
import { SearchInput } from '@/components/fitness/SearchInput';
import { Select } from '@/components/fitness/Field';
import { ConfirmDialog } from '@/components/fitness/Modal';
import { Modal } from '@/components/fitness/Modal';
import { WorkoutDetailModal } from '@/components/fitness/WorkoutDetailModal';
import { EmptyState } from '@/components/fitness/EmptyState';
import { EXERCISES } from '@/services/exerciseLibrary';
import { estimateWorkoutBurn, generateWorkoutPlan } from '@/services/workoutEngine';
import type {
  Equipment,
  Exercise,
  FitnessGoal,
  FitnessLevel,
  MuscleGroup,
  PlannedWorkout,
  WorkoutLocation,
} from '@/types/fitness';
import {
  GOAL_LABELS,
  LEVEL_LABELS,
  LOCATION_LABELS,
  MUSCLE_LABELS,
  cn,
  formatShortDate,
  todayISO,
  addDays,
  weekdayLong,
} from '@/utils/fitness';

const MUSCLES: Array<MuscleGroup | 'all'> = ['all', 'chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio', 'full_body'];

const EQUIPMENT_LABELS: Record<Equipment, string> = {
  bodyweight: 'Bodyweight',
  dumbbells: 'Dumbbells',
  barbell: 'Barbell',
  bands: 'Bands',
  machines: 'Machines',
  kettlebell: 'Kettlebell',
  pullup_bar: 'Pull-up bar',
};

export default function PlannerPage() {
  const { data, savePlan, toggleWorkoutComplete } = useFitnessData();
  const toast = useFitnessToast();
  const [duration, setDuration] = useState(45);
  const [days, setDays] = useState(data?.profile.weeklyGoal ?? 4);
  const [location, setLocation] = useState<WorkoutLocation>(data?.profile.location ?? 'gym');
  const [level, setLevel] = useState<FitnessLevel>(data?.profile.fitnessLevel ?? 'intermediate');
  const [goal, setGoal] = useState<FitnessGoal>(data?.profile.goals[0] ?? 'build_muscle');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<PlannedWorkout | null>(null);
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all');
  const [exerciseLevel, setExerciseLevel] = useState<FitnessLevel | 'all'>('all');
  const [showAll, setShowAll] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  const today = todayISO();
  const nextSeven = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(today, index)), [today]);

  const planWorkouts = useMemo(() => {
    if (!data) return [];
    return data.plannedWorkouts
      .filter((workout) => workout.date >= today && workout.date <= addDays(today, 6))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [data, today]);

  const filteredExercises = useMemo(() => {
    const search = query.trim().toLowerCase();
    return EXERCISES.filter((exercise) => {
      const muscleMatch = muscle === 'all' || exercise.muscle === muscle;
      const levelMatch = exerciseLevel === 'all' || exercise.difficulty === exerciseLevel;
      const searchMatch = !search || exercise.name.toLowerCase().includes(search) || exercise.muscle.includes(search);
      return muscleMatch && levelMatch && searchMatch;
    });
  }, [query, muscle, exerciseLevel]);

  if (!data) return null;

  const completedCount = planWorkouts.filter((workout) => workout.completed).length;
  const trainingSessions = planWorkouts.filter((workout) => !workout.title.startsWith('Rest'));
  const totalDuration = trainingSessions.reduce((sum, workout) => sum + workout.durationMin, 0);
  const estimatedBurn = trainingSessions.reduce(
    (sum, workout) => sum + estimateWorkoutBurn(workout, data.profile.weightKg),
    0,
  );
  const visibleExercises = showAll ? filteredExercises : filteredExercises.slice(0, 9);
  const hasExistingPlan = data.plannedWorkouts.some(
    (workout) => workout.date >= today && (workout.source === 'coach' || workout.source === 'starter'),
  );

  const buildPlan = () => {
    const workouts = generateWorkoutPlan(data.profile, {
      daysPerWeek: days,
      durationMin: duration,
      location,
      level,
      goal,
      equipment: data.profile.equipment,
      startDate: todayISO(),
    });
    savePlan(workouts);
    setConfirmOpen(false);
    toast.success(`New ${days}-day plan generated for the next week.`);
  };

  const requestGenerate = () => {
    if (hasExistingPlan) {
      setConfirmOpen(true);
    } else {
      buildPlan();
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Adaptive programming"
        title="AI workout planner"
        description="A structured 7-day plan built around your goal, schedule, equipment and recovery."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={requestGenerate}
            >
              Regenerate
            </Button>
            <Link to="/schedule">
              <Button size="sm" icon={<CalendarDays className="h-3.5 w-3.5" />}>
                Open schedule
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassCard className="xl:col-span-2">
          <CardHeader
            title="Build your week"
            description="Adjust the inputs, then generate a fresh seven-day block"
            icon={<Sparkles className="h-4 w-4" />}
            action={<StatusBadge tone="volt">Adaptive engine</StatusBadge>}
          />
          <div className="mt-5 space-y-4">
            <div>
              <p className="form-label">Session length</p>
              <div className="flex flex-wrap gap-1.5">
                {[30, 45, 60, 75, 90].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDuration(value)}
                    className={cn(
                      'rounded-lg border px-3 py-2 text-xs font-semibold transition',
                      duration === value
                        ? 'border-volt-400/40 bg-volt-400/10 text-volt-300'
                        : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-white',
                    )}
                  >
                    {value} min
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <p className="form-label mb-0">Sessions per week</p>
                <span className="text-[10px] font-semibold text-volt-300">{days} training days</span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDays(value)}
                    className={cn(
                      'rounded-lg border py-2 text-xs font-bold transition',
                      days === value
                        ? 'border-volt-400/40 bg-volt-400/10 text-volt-300'
                        : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-white',
                    )}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="form-label">Training location</p>
                <SegmentedControl<WorkoutLocation>
                  ariaLabel="Training location"
                  value={location}
                  onChange={setLocation}
                  size="sm"
                  options={[
                    { value: 'gym', label: 'Gym', icon: <Building2 className="h-3.5 w-3.5" /> },
                    { value: 'home', label: 'Home', icon: <Home className="h-3.5 w-3.5" /> },
                  ]}
                />
              </div>
              <Select
                label="Primary goal"
                value={goal}
                onChange={(event) => setGoal(event.target.value as FitnessGoal)}
                options={Object.entries(GOAL_LABELS).map(([value, label]) => ({ value, label }))}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="form-label">Experience level</p>
                <SegmentedControl<FitnessLevel>
                  ariaLabel="Experience level"
                  value={level}
                  onChange={setLevel}
                  size="sm"
                  options={[
                    { value: 'beginner', label: 'Beginner' },
                    { value: 'intermediate', label: 'Intermediate' },
                    { value: 'advanced', label: 'Advanced' },
                  ]}
                />
              </div>
              <div>
                <p className="form-label">Equipment in use</p>
                <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-[11px] text-slate-400">
                  {data.profile.equipment.map((item) => EQUIPMENT_LABELS[item]).join(' · ')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
              <Button onClick={requestGenerate} icon={<Sparkles className="h-4 w-4" />}>
                Generate 7-day plan
              </Button>
              <Link to="/profile">
                <Button variant="ghost" size="sm">
                  Edit preferences
                </Button>
              </Link>
              <span className="text-[10px] text-slate-600">
                Plan is saved locally and can be changed anytime.
              </span>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <CardHeader title="Week snapshot" description="Your current plan at a glance" icon={<Target className="h-4 w-4" />} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Snapshot icon={<Dumbbell className="h-4 w-4" />} value={`${completedCount}/${trainingSessions.length}`} label="Sessions done" />
            <Snapshot icon={<Clock className="h-4 w-4" />} value={`${totalDuration}`} label="Planned minutes" />
            <Snapshot icon={<Flame className="h-4 w-4" />} value={estimatedBurn.toLocaleString('en-US')} label="Est. kcal burn" />
            <Snapshot icon={<TrendingUp className="h-4 w-4" />} value={`${data.profile.weeklyGoal}`} label="Weekly target" />
          </div>
          <div className="mt-4 rounded-xl border border-volt-400/15 bg-volt-400/[0.04] p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-volt-300">
              <Zap className="h-3 w-3" /> Coach note
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
              {completedCount >= trainingSessions.length && trainingSessions.length > 0
                ? 'Every session is complete. Keep the rest days easy and prioritize sleep before adding extra work.'
                : trainingSessions.length === 0
                  ? 'Generate a plan to create a balanced week of push, pull, legs and recovery.'
                  : `${trainingSessions.length - completedCount} session${trainingSessions.length - completedCount === 1 ? '' : 's'} left. Follow the order as written so the big lifts get your freshest effort.`}
            </p>
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <CardHeader
          title="Next 7 days"
          description={`${formatShortDate(today)} – ${formatShortDate(addDays(today, 6))}`}
          icon={<CalendarDays className="h-4 w-4" />}
          action={
            planWorkouts.length > 0 ? (
              <StatusBadge tone="mint">{planWorkouts.length} days planned</StatusBadge>
            ) : undefined
          }
        />
        {planWorkouts.length === 0 ? (
          <EmptyState
            compact
            icon={<CalendarDays className="h-5 w-5" />}
            title="No sessions on the calendar"
            description="Use the plan builder above to create a week that matches your goals and schedule."
            action={
              <Button size="sm" onClick={requestGenerate} icon={<Sparkles className="h-3.5 w-3.5" />}>
                Build my week
              </Button>
            }
          />
        ) : (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {nextSeven.map((date) => {
              const workout = planWorkouts.find((item) => item.date === date);
              const isRest = workout?.title.startsWith('Rest');
              const isToday = date === today;
              return (
                <div
                  key={date}
                  className={cn(
                    'group relative flex flex-col rounded-2xl border p-3.5 transition',
                    isToday
                      ? 'border-volt-400/30 bg-volt-400/[0.045]'
                      : workout
                        ? 'border-white/[0.07] bg-white/[0.02] hover:border-white/15'
                        : 'border-dashed border-white/[0.06] bg-white/[0.01]',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={cn('text-[9px] font-bold uppercase tracking-[0.16em]', isToday ? 'text-volt-300' : 'text-slate-600')}>
                        {isToday ? 'Today' : weekdayLong(date)}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-300">{formatShortDate(date)}</p>
                    </div>
                    {workout?.completed ? (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-mint-400/15 text-mint-300">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    ) : workout ? (
                      <span className={cn('h-1.5 w-1.5 rounded-full', isRest ? 'bg-slate-600' : 'bg-volt-400 shadow-glow-sm')} />
                    ) : null}
                  </div>

                  {workout ? (
                    <>
                      <button onClick={() => setSelectedWorkout(workout)} className="mt-3 flex-1 text-left">
                        <p className="text-sm font-semibold leading-snug text-white">{workout.title}</p>
                        <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-500">{workout.focus}</p>
                      </button>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                        <span className="text-[10px] text-slate-500">
                          {isRest ? 'Recovery' : `${workout.exercises.length} ex · ${workout.durationMin} min`}
                        </span>
                        {!isRest && (
                          <button
                            onClick={() => {
                              toggleWorkoutComplete(workout.id);
                              toast.success(workout.completed ? `${workout.title} marked incomplete.` : `${workout.title} completed.`);
                            }}
                            className={cn(
                              'rounded-md border px-1.5 py-1 text-[9px] font-bold transition',
                              workout.completed
                                ? 'border-mint-400/25 bg-mint-400/[0.08] text-mint-300'
                                : 'border-white/10 text-slate-500 hover:border-volt-400/40 hover:text-volt-300',
                            )}
                          >
                            {workout.completed ? 'Done' : 'Complete'}
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="mt-3 flex flex-1 flex-col justify-between">
                      <p className="text-xs text-slate-600">Unplanned</p>
                      <button
                        onClick={requestGenerate}
                        className="mt-3 text-left text-[10px] font-semibold text-slate-500 transition hover:text-volt-300"
                      >
                        Generate a session →
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>

      <GlassCard>
        <CardHeader
          title="Exercise library"
          description={`${EXERCISES.length} movements with setup cues and coaching notes`}
          icon={<Dumbbell className="h-4 w-4" />}
          action={<StatusBadge tone="slate">{filteredExercises.length} results</StatusBadge>}
        />
        <div className="mt-4 flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <SearchInput
            value={query}
            onChange={(value) => {
              setQuery(value);
              setShowAll(false);
            }}
            placeholder="Search exercises…"
            className="lg:w-72"
            ariaLabel="Search exercise library"
          />
          <div className="-mx-1 flex flex-1 gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none">
            {MUSCLES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setMuscle(item);
                  setShowAll(false);
                }}
                className={cn(
                  'shrink-0 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold transition',
                  muscle === item
                    ? 'border-volt-400/40 bg-volt-400/10 text-volt-300'
                    : 'border-white/[0.07] bg-white/[0.02] text-slate-500 hover:text-white',
                )}
              >
                {item === 'all' ? 'All muscles' : MUSCLE_LABELS[item]}
              </button>
            ))}
          </div>
          <Select
            value={exerciseLevel}
            onChange={(event) => {
              setExerciseLevel(event.target.value as FitnessLevel | 'all');
              setShowAll(false);
            }}
            options={[
              { value: 'all', label: 'All levels' },
              ...Object.entries(LEVEL_LABELS).map(([value, label]) => ({ value, label })),
            ]}
            wrapperClassName="lg:w-40"
            aria-label="Filter exercise level"
          />
        </div>

        {filteredExercises.length === 0 ? (
          <EmptyState
            compact
            icon={<Dumbbell className="h-5 w-5" />}
            title="No exercises found"
            description="Try a different search term or clear the muscle and level filters."
          />
        ) : (
          <>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
              {visibleExercises.map((exercise) => (
                <button
                  key={exercise.id}
                  onClick={() => setSelectedExercise(exercise)}
                  className="group flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-left transition hover:border-volt-400/25 hover:bg-white/[0.04]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-ink-900 text-slate-500 transition group-hover:border-volt-400/20 group-hover:text-volt-400">
                    <Dumbbell className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-white">{exercise.name}</span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-700 transition group-hover:text-volt-400" />
                    </span>
                    <span className="mt-0.5 block text-[10px] text-slate-500">
                      {MUSCLE_LABELS[exercise.muscle]} · {EQUIPMENT_LABELS[exercise.equipment]}
                    </span>
                    <span className="mt-1.5 flex items-center gap-2 text-[9px] text-slate-600">
                      <span className="rounded bg-white/[0.04] px-1.5 py-0.5">{exercise.sets} × {exercise.reps}</span>
                      <span className="capitalize">{exercise.difficulty}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
            {filteredExercises.length > 9 && (
              <div className="mt-4 text-center">
                <Button variant="ghost" size="sm" onClick={() => setShowAll((current) => !current)}>
                  {showAll ? 'Show fewer exercises' : `Show all ${filteredExercises.length} exercises`}
                </Button>
              </div>
            )}
          </>
        )}
      </GlassCard>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={buildPlan}
        title="Replace your current plan?"
        description="Generating a new block replaces existing coach and starter sessions for the upcoming week. Custom workouts and completed history are kept."
        confirmLabel="Regenerate plan"
        icon={<RefreshCw className="h-4 w-4" />}
      />

      <WorkoutDetailModal workout={selectedWorkout} onClose={() => setSelectedWorkout(null)} />

      <Modal
        open={Boolean(selectedExercise)}
        onClose={() => setSelectedExercise(null)}
        title={selectedExercise?.name}
        description={selectedExercise ? `${MUSCLE_LABELS[selectedExercise.muscle]} · ${EQUIPMENT_LABELS[selectedExercise.equipment]}` : undefined}
        icon={<Dumbbell className="h-4 w-4" />}
        footer={
          <Button size="sm" onClick={() => setSelectedExercise(null)}>
            Close
          </Button>
        }
      >
        {selectedExercise && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <StatusBadge tone="volt">{selectedExercise.sets} sets × {selectedExercise.reps}</StatusBadge>
              <StatusBadge tone="slate">{selectedExercise.restSec}s rest</StatusBadge>
              <StatusBadge tone="slate">
                {selectedExercise.location === 'both' ? 'Gym & home' : LOCATION_LABELS[selectedExercise.location]}
              </StatusBadge>
              <StatusBadge tone="sky">{LEVEL_LABELS[selectedExercise.difficulty]}</StatusBadge>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">How to perform</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{selectedExercise.instructions}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Coach cues</p>
              <ul className="mt-2 space-y-1.5">
                {selectedExercise.cues.map((cue) => (
                  <li key={cue} className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-volt-400" />
                    {cue}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-[10px] text-slate-500">
              <ArrowRight className="h-3.5 w-3.5 text-volt-400" />
              Add this movement to a custom session from the Workout Schedule page.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Snapshot({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <span className="text-slate-500">{icon}</span>
      <p className="mt-2 font-display text-lg font-bold leading-none text-white">{value}</p>
      <p className="mt-1 text-[9px] text-slate-500">{label}</p>
    </div>
  );
}
