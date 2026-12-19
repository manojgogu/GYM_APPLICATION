import { useEffect, useMemo, useState } from 'react';
import { Check, Dumbbell, Plus, X } from 'lucide-react';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { EXERCISES } from '@/services/exerciseLibrary';
import type { FitnessLevel, MuscleGroup, PlannedWorkout, WorkoutLocation } from '@/types/fitness';
import { LEVEL_LABELS, MUSCLE_LABELS, cn, todayISO, uid } from '@/utils/fitness';
import { Button } from './Button';
import { Modal } from './Modal';
import { Input, Select } from './Field';
import { SearchInput } from './SearchInput';

const MUSCLES: Array<MuscleGroup | 'all'> = ['all', 'chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio', 'full_body'];

export function CustomWorkoutModal({
  open,
  onClose,
  initialDate,
}: {
  open: boolean;
  onClose: () => void;
  initialDate?: string;
}) {
  const { data, addPlannedWorkout } = useFitnessData();
  const toast = useFitnessToast();
  const [date, setDate] = useState(todayISO());
  const [title, setTitle] = useState('Custom Session');
  const [focus, setFocus] = useState('My own mix');
  const [duration, setDuration] = useState(45);
  const [location, setLocation] = useState<WorkoutLocation>('gym');
  const [level, setLevel] = useState<FitnessLevel>('intermediate');
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setDate(initialDate ?? todayISO());
    setTitle('Custom Session');
    setFocus('My own mix');
    setDuration(45);
    setLocation(data?.profile.location ?? 'gym');
    setLevel(data?.profile.fitnessLevel ?? 'intermediate');
    setQuery('');
    setMuscle('all');
    setSelectedIds([]);
  }, [open, initialDate, data]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return EXERCISES.filter((exercise) => {
      const muscleMatch = muscle === 'all' || exercise.muscle === muscle;
      const searchMatch = !search || exercise.name.toLowerCase().includes(search);
      return muscleMatch && searchMatch;
    });
  }, [query, muscle]);

  const selectedExercises = selectedIds
    .map((id) => EXERCISES.find((exercise) => exercise.id === id))
    .filter((exercise): exercise is NonNullable<typeof exercise> => Boolean(exercise));

  const toggleExercise = (id: string) => {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 8) {
        toast.info('Keep custom sessions to 8 exercises or fewer.');
        return current;
      }
      return [...current, id];
    });
  };

  const save = () => {
    if (title.trim().length < 2) {
      toast.error('Give your workout a name.');
      return;
    }
    if (selectedExercises.length === 0) {
      toast.error('Select at least one exercise.');
      return;
    }
    const workout: PlannedWorkout = {
      id: uid('wo'),
      date,
      title: title.trim(),
      focus: focus.trim() || 'Custom session',
      durationMin: Math.max(10, Math.min(180, duration)),
      difficulty: level,
      location,
      exercises: selectedExercises.map((exercise) => ({
        exerciseId: exercise.id,
        name: exercise.name,
        muscle: exercise.muscle,
        sets: exercise.sets,
        reps: exercise.reps,
        restSec: exercise.restSec,
      })),
      completed: false,
      source: 'custom',
    };
    addPlannedWorkout(workout);
    toast.success(`${workout.title} added to ${date}.`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a custom workout"
      description="Build your own session and place it on the calendar."
      size="xl"
      icon={<Dumbbell className="h-4 w-4" />}
      footer={
        <>
          <span className="mr-auto hidden text-[10px] text-slate-500 sm:block">
            {selectedExercises.length} exercise{selectedExercises.length === 1 ? '' : 's'} selected
          </span>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={save} disabled={selectedExercises.length === 0} icon={<Plus className="h-3.5 w-3.5" />}>
            Add workout
          </Button>
        </>
      }
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <Input label="Workout name" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Saturday strength" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            <Input
              label="Duration (min)"
              type="number"
              min={10}
              max={180}
              value={duration}
              onChange={(event) => setDuration(Number(event.target.value))}
            />
          </div>
          <Input label="Focus" value={focus} onChange={(event) => setFocus(event.target.value)} placeholder="Upper body · Push" />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Location"
              value={location}
              onChange={(event) => setLocation(event.target.value as WorkoutLocation)}
              options={[
                { value: 'gym', label: 'Gym' },
                { value: 'home', label: 'Home' },
              ]}
            />
            <Select
              label="Difficulty"
              value={level}
              onChange={(event) => setLevel(event.target.value as FitnessLevel)}
              options={Object.entries(LEVEL_LABELS).map(([value, label]) => ({ value, label }))}
            />
          </div>
          <div className="rounded-xl border border-volt-400/15 bg-volt-400/[0.04] p-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-volt-300">Selected exercises</p>
            {selectedExercises.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedExercises.map((exercise) => (
                  <span
                    key={exercise.id}
                    className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-ink-900/60 py-1 pl-2 pr-1 text-[10px] font-medium text-slate-300"
                  >
                    {exercise.name}
                    <button
                      onClick={() => toggleExercise(exercise.id)}
                      className="rounded p-0.5 text-slate-500 transition hover:bg-white/10 hover:text-white"
                      aria-label={`Remove ${exercise.name}`}
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-[10px] text-slate-500">Pick movements from the library to build your session.</p>
            )}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Exercise library</p>
            <span className="text-[10px] text-slate-600">{filtered.length} shown</span>
          </div>
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search exercises…"
            ariaLabel="Search custom workout exercises"
          />
          <div className="mt-2 flex gap-1 overflow-x-auto pb-1 scrollbar-none">
            {MUSCLES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMuscle(item)}
                className={cn(
                  'shrink-0 rounded-full border px-2 py-1 text-[9px] font-semibold transition',
                  muscle === item
                    ? 'border-volt-400/40 bg-volt-400/10 text-volt-300'
                    : 'border-white/[0.07] bg-white/[0.02] text-slate-500 hover:text-white',
                )}
              >
                {item === 'all' ? 'All' : MUSCLE_LABELS[item]}
              </button>
            ))}
          </div>
          <div className="scrollbar-thin mt-2 max-h-[330px] space-y-1 overflow-y-auto pr-1">
            {filtered.map((exercise) => {
              const active = selectedIds.includes(exercise.id);
              return (
                <button
                  key={exercise.id}
                  type="button"
                  onClick={() => toggleExercise(exercise.id)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition',
                    active
                      ? 'border-volt-400/30 bg-volt-400/[0.06]'
                      : 'border-white/[0.05] bg-white/[0.02] hover:border-white/15',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                      active ? 'border-volt-400 bg-volt-400 text-ink-950' : 'border-white/15 text-transparent',
                    )}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-semibold text-slate-200">{exercise.name}</span>
                    <span className="block text-[9px] text-slate-600">
                      {MUSCLE_LABELS[exercise.muscle]} · {exercise.sets} × {exercise.reps}
                    </span>
                  </span>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="rounded-lg border border-dashed border-white/10 py-8 text-center text-[10px] text-slate-500">
                No exercises match that search.
              </p>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
