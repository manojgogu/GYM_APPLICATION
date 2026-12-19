import { EXERCISES } from '@/services/exerciseLibrary';
import type {
  Equipment,
  Exercise,
  FitnessGoal,
  FitnessLevel,
  FitnessProfile,
  MuscleGroup,
  PlanExercise,
  PlannedWorkout,
  WorkoutLocation,
} from '@/types/fitness';
import { addDays, estimateBurnedCalories, todayISO, uid } from '@/utils/fitness';

export interface PlanOptions {
  daysPerWeek: number;
  durationMin: number;
  location: WorkoutLocation;
  level: FitnessLevel;
  goal: FitnessGoal;
  equipment: Equipment[];
  startDate?: string;
}

interface FocusTemplate {
  name: string;
  focus: string;
  muscles: MuscleGroup[];
  tag: 'push' | 'pull' | 'legs' | 'upper' | 'lower' | 'full' | 'conditioning' | 'recovery';
}

const FOCUS_TEMPLATES: Record<FocusTemplate['tag'], FocusTemplate> = {
  push: { name: 'Push Power', focus: 'Chest · Shoulders · Triceps', muscles: ['chest', 'shoulders', 'arms'], tag: 'push' },
  pull: { name: 'Pull & Posture', focus: 'Back · Biceps · Rear delts', muscles: ['back', 'arms', 'shoulders'], tag: 'pull' },
  legs: { name: 'Leg Day Build', focus: 'Quads · Hamstrings · Glutes', muscles: ['legs', 'core'], tag: 'legs' },
  upper: { name: 'Upper Body Strength', focus: 'Chest · Back · Shoulders', muscles: ['chest', 'back', 'shoulders', 'arms'], tag: 'upper' },
  lower: { name: 'Lower Body Strength', focus: 'Legs · Glutes · Core', muscles: ['legs', 'core'], tag: 'lower' },
  full: { name: 'Full Body Flow', focus: 'Total body compound strength', muscles: ['legs', 'chest', 'back', 'shoulders', 'core'], tag: 'full' },
  conditioning: { name: 'Engine Builder', focus: 'Cardio · Core · Conditioning', muscles: ['cardio', 'full_body', 'core'], tag: 'conditioning' },
  recovery: { name: 'Recovery & Mobility', focus: 'Mobility · Active recovery', muscles: ['full_body', 'core'], tag: 'recovery' },
};

const TRAINING_DAYS: Record<number, number[]> = {
  1: [2],
  2: [1, 4],
  3: [0, 2, 4],
  4: [0, 1, 3, 5],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};

const TAG_ROTATION: Record<number, FocusTemplate['tag'][]> = {
  1: ['full'],
  2: ['full', 'full'],
  3: ['full', 'full', 'conditioning'],
  4: ['upper', 'lower', 'upper', 'lower'],
  5: ['push', 'pull', 'legs', 'upper', 'conditioning'],
  6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'],
  7: ['push', 'pull', 'legs', 'upper', 'lower', 'conditioning', 'recovery'],
};

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const clone = [...items];
  for (let index = clone.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [clone[index], clone[swap]] = [clone[swap], clone[index]];
  }
  return clone;
}

function isAvailable(exercise: Exercise, options: PlanOptions): boolean {
  const atLocation = exercise.location === 'both' || exercise.location === options.location;
  if (!atLocation) return false;
  if (exercise.equipment === 'bodyweight') return true;
  return options.equipment.includes(exercise.equipment);
}

function difficultyAllowed(exercise: Exercise, level: FitnessLevel): boolean {
  if (level === 'advanced') return true;
  if (level === 'intermediate') return exercise.difficulty !== 'advanced';
  return exercise.difficulty === 'beginner';
}

function repScheme(exercise: Exercise, goal: FitnessGoal, level: FitnessLevel) {
  const isConditioning = exercise.muscle === 'cardio' || exercise.muscle === 'full_body';
  if (isConditioning) {
    return { sets: level === 'beginner' ? 3 : 4, reps: exercise.reps, restSec: 30 };
  }
  switch (goal) {
    case 'get_stronger':
      return { sets: 5, reps: '5', restSec: 150 };
    case 'build_muscle':
      return { sets: 4, reps: '8–12', restSec: 80 };
    case 'lose_weight':
      return { sets: 3, reps: '12–15', restSec: 45 };
    case 'improve_endurance':
      return { sets: 3, reps: '15–20', restSec: 35 };
    default:
      return { sets: exercise.sets, reps: exercise.reps, restSec: exercise.restSec };
  }
}

function pickExercises(
  template: FocusTemplate,
  options: PlanOptions,
  random: () => number,
): PlanExercise[] {
  const count = Math.min(8, Math.max(4, Math.round(options.durationMin / 11)));

  let pool = EXERCISES.filter(
    (exercise) =>
      isAvailable(exercise, options) &&
      difficultyAllowed(exercise, options.level) &&
      template.muscles.includes(exercise.muscle),
  );

  if (pool.length < count) {
    const extra = EXERCISES.filter(
      (exercise) =>
        isAvailable(exercise, options) &&
        difficultyAllowed(exercise, options.level) &&
        !pool.some((item) => item.id === exercise.id) &&
        exercise.muscle !== 'cardio',
    );
    pool = [...pool, ...shuffle(extra, random)];
  }

  const shuffled = shuffle(pool, random);

  if (template.tag === 'recovery') {
    return shuffled.slice(0, 3).map((exercise) => ({
      exerciseId: exercise.id,
      name: exercise.name,
      muscle: exercise.muscle,
      sets: 2,
      reps: '45–60 sec',
      restSec: 0,
    }));
  }

  const primaryMuscles = template.muscles;
  const selected: Exercise[] = [];
  for (const muscle of primaryMuscles) {
    const match = shuffled.find((exercise) => exercise.muscle === muscle && !selected.includes(exercise));
    if (match) selected.push(match);
  }
  for (const exercise of shuffled) {
    if (selected.length >= count) break;
    if (!selected.includes(exercise)) selected.push(exercise);
  }

  if (options.goal === 'lose_weight' && template.tag !== 'conditioning') {
    const finisher = shuffled.find((exercise) => exercise.muscle === 'cardio');
    if (finisher && selected.length < 8) selected.push(finisher);
  }

  return selected.slice(0, count).map((exercise) => {
    const scheme = repScheme(exercise, options.goal, options.level);
    return {
      exerciseId: exercise.id,
      name: exercise.name,
      muscle: exercise.muscle,
      sets: scheme.sets,
      reps: scheme.reps,
      restSec: scheme.restSec,
    };
  });
}

export function generateWorkoutPlan(profile: FitnessProfile, overrides: Partial<PlanOptions> = {}): PlannedWorkout[] {
  const options: PlanOptions = {
    daysPerWeek: profile.weeklyGoal || 4,
    durationMin: 45,
    location: profile.location,
    level: profile.fitnessLevel,
    goal: profile.goals[0] ?? 'build_muscle',
    equipment: profile.equipment,
    startDate: todayISO(),
    ...overrides,
  };

  const days = Math.max(1, Math.min(7, options.daysPerWeek));
  const trainingDayIndexes = TRAINING_DAYS[days] ?? TRAINING_DAYS[4];
  const rotation = TAG_ROTATION[days] ?? TAG_ROTATION[4];
  const startDate = options.startDate ?? todayISO();

  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(startDate, index);
    const trainingPosition = trainingDayIndexes.indexOf(index);

    if (trainingPosition === -1) {
      return {
        id: uid('wo'),
        date,
        title: 'Rest & Recover',
        focus: 'Sleep · Hydration · Light movement',
        durationMin: 15,
        difficulty: 'beginner' as FitnessLevel,
        location: options.location,
        exercises: [
          {
            exerciseId: 'hip-mobility-flow',
            name: 'Hip Mobility Flow',
            muscle: 'full_body' as MuscleGroup,
            sets: 2,
            reps: '5 min',
            restSec: 0,
          },
        ],
        completed: false,
        source: 'coach' as const,
      } satisfies PlannedWorkout;
    }

    const tag = rotation[trainingPosition % rotation.length] ?? 'full';
    const template = FOCUS_TEMPLATES[tag];
    const random = seededRandom(hashString(`${date}-${tag}-${options.goal}-${options.level}-${options.location}`));
    const exercises = pickExercises(template, options, random);
    const recovery = template.tag === 'recovery';

    return {
      id: uid('wo'),
      date,
      title: recovery ? 'Recovery & Mobility' : template.name,
      focus: recovery ? 'Mobility · Active recovery' : template.focus,
      durationMin: recovery ? 20 : options.durationMin,
      difficulty: recovery ? 'beginner' : options.level,
      location: options.location,
      exercises,
      completed: false,
      source: 'coach' as const,
    } satisfies PlannedWorkout;
  });
}

export function estimateWorkoutBurn(workout: PlannedWorkout, weightKg: number): number {
  return estimateBurnedCalories(workout.durationMin, workout.difficulty, weightKg);
}

export function weeklyVolume(workouts: PlannedWorkout[]): number {
  return workouts.reduce((total, workout) => {
    if (workout.completed) return total;
    return total + workout.exercises.reduce((sum, exercise) => sum + exercise.sets * 10, 0);
  }, 0);
}
