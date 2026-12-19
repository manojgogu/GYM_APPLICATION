import { Check, Clock, Dumbbell, Flame, MapPin, Trash2, TrendingUp } from 'lucide-react';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import type { PlannedWorkout } from '@/types/fitness';
import { LEVEL_LABELS, MUSCLE_LABELS, formatRelativeDay, weekdayLong } from '@/utils/fitness';
import { Button } from './Button';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';
import { estimateWorkoutBurn } from '@/services/workoutEngine';

export function WorkoutDetailModal({
  workout,
  onClose,
  onRemove,
}: {
  workout: PlannedWorkout | null;
  onClose: () => void;
  onRemove?: (id: string) => void;
}) {
  const { data, toggleWorkoutComplete } = useFitnessData();
  const toast = useFitnessToast();

  if (!workout || !data) return null;
  const burn = estimateWorkoutBurn(workout, data.profile.weightKg);

  const handleToggle = () => {
    toggleWorkoutComplete(workout.id);
    toast.success(workout.completed ? `${workout.title} marked incomplete.` : `${workout.title} completed. Nice work.`);
    onClose();
  };

  const handleRemove = () => {
    onRemove?.(workout.id);
    toast.info('Workout removed from your schedule.');
    onClose();
  };

  return (
    <Modal
      open={Boolean(workout)}
      onClose={onClose}
      title={workout.title}
      description={`${weekdayLong(workout.date)} · ${formatRelativeDay(workout.date)}`}
      size="lg"
      icon={<Dumbbell className="h-4 w-4" />}
      footer={
        <>
          {onRemove && (
            <Button variant="danger" size="sm" onClick={handleRemove} icon={<Trash2 className="h-3.5 w-3.5" />}>
              Remove
            </Button>
          )}
          <Button
            size="sm"
            variant={workout.completed ? 'secondary' : 'primary'}
            onClick={handleToggle}
            icon={<Check className="h-3.5 w-3.5" />}
          >
            {workout.completed ? 'Mark incomplete' : 'Complete workout'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={workout.completed ? 'mint' : 'volt'} dot>
            {workout.completed ? 'Completed' : 'Planned'}
          </StatusBadge>
          <StatusBadge tone="slate" icon={<Clock className="h-3 w-3" />}>{workout.durationMin} min</StatusBadge>
          <StatusBadge tone="slate" icon={<TrendingUp className="h-3 w-3" />}>{LEVEL_LABELS[workout.difficulty]}</StatusBadge>
          <StatusBadge tone="slate" icon={<MapPin className="h-3 w-3" />}>{workout.location}</StatusBadge>
          <StatusBadge tone="amber" icon={<Flame className="h-3 w-3" />}>~{burn} kcal</StatusBadge>
        </div>

        <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-xs leading-relaxed text-slate-400">
          <span className="font-semibold text-white">Focus:</span> {workout.focus}
        </p>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Exercise sequence</p>
            <span className="text-[10px] text-slate-600">{workout.exercises.length} movements</span>
          </div>
          <div className="space-y-1.5">
            {workout.exercises.map((exercise, index) => (
              <div
                key={`${exercise.exerciseId}-${index}`}
                className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-ink-900 text-[10px] font-bold text-slate-500">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">{exercise.name}</p>
                  <p className="text-[10px] text-slate-500">{MUSCLE_LABELS[exercise.muscle]} · rest {exercise.restSec}s</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-volt-300">{exercise.sets} × {exercise.reps}</p>
                  <p className="text-[9px] uppercase tracking-wide text-slate-600">sets × reps</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[10px] leading-relaxed text-slate-600">
          Demo coaching data. Workout completion is saved locally and updates your dashboard, schedule and progress charts.
        </p>
      </div>
    </Modal>
  );
}
