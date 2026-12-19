import type {
  ActivityLevel,
  FitnessGoal,
  FitnessLevel,
  FitnessProfile,
  MacroTargets,
  WorkoutLocation,
} from '@/types/fitness';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromISODate(value: string): Date {
  return new Date(`${value}T12:00:00`);
}

export function addDays(value: string | Date, days: number): string {
  const date = typeof value === 'string' ? fromISODate(value) : new Date(value);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function startOfWeek(value: string | Date = new Date()): string {
  const date = typeof value === 'string' ? fromISODate(value) : new Date(value);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  return toISODate(date);
}

export function lastNDays(count: number): string[] {
  const days: string[] = [];
  for (let index = count - 1; index >= 0; index -= 1) {
    days.push(addDays(todayISO(), -index));
  }
  return days;
}

export function formatShortDate(value: string): string {
  return fromISODate(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatLongDate(value: string | Date = new Date()): string {
  const date = typeof value === 'string' ? fromISODate(value) : value;
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export function formatRelativeDay(value: string): string {
  const today = todayISO();
  if (value === today) return 'Today';
  if (value === addDays(today, 1)) return 'Tomorrow';
  if (value === addDays(today, -1)) return 'Yesterday';
  return formatShortDate(value);
}

export function weekdayShort(value: string): string {
  return fromISODate(value).toLocaleDateString('en-US', { weekday: 'short' });
}

export function weekdayLong(value: string): string {
  return fromISODate(value).toLocaleDateString('en-US', { weekday: 'long' });
}

export function daysBetween(from: string, to: string): number {
  const diff = fromISODate(to).getTime() - fromISODate(from).getTime();
  return Math.round(diff / 86_400_000);
}

export function round(value: number, decimals = 0): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatWeight(kg: number, metric = true): string {
  return metric ? `${round(kg, 1)} kg` : `${round(kg * 2.20462, 1)} lb`;
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_ADJUSTMENT: Record<FitnessGoal, number> = {
  lose_weight: -450,
  build_muscle: 300,
  get_stronger: 150,
  improve_endurance: 100,
  stay_active: 0,
};

export function calculateMacroTargets(profile: FitnessProfile): MacroTargets {
  const { weightKg, heightCm, age, gender, activityLevel, goals } = profile;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = gender === 'male' ? base + 5 : gender === 'female' ? base - 161 : base - 78;
  const tdee = bmr * ACTIVITY_MULTIPLIER[activityLevel] || bmr * 1.375;

  const primaryGoal = goals[0] ?? 'stay_active';
  const goalAdjustment = GOAL_ADJUSTMENT[primaryGoal] ?? 0;
  const calories = Math.max(1400, Math.round((tdee + goalAdjustment) / 10) * 10);

  const proteinFactor =
    primaryGoal === 'build_muscle' || primaryGoal === 'get_stronger'
      ? 2
      : primaryGoal === 'lose_weight'
        ? 1.9
        : 1.6;
  const protein = Math.round(weightKg * proteinFactor);
  const fat = Math.round((calories * 0.27) / 9);
  const carbs = Math.max(60, Math.round((calories - protein * 4 - fat * 9) / 4));

  return {
    calories,
    protein,
    carbs,
    fat,
    waterMl: Math.round((weightKg * 35) / 50) * 50,
  };
}

export function bmiFor(profile: Pick<FitnessProfile, 'weightKg' | 'heightCm'>): number {
  const height = profile.heightCm / 100;
  if (!height) return 0;
  return round(profile.weightKg / (height * height), 1);
}

export function bmiLabel(bmi: number): string {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Healthy';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function estimateBurnedCalories(
  durationMin: number,
  intensity: FitnessLevel,
  weightKg = 78,
): number {
  const met = intensity === 'beginner' ? 5 : intensity === 'intermediate' ? 7 : 8.5;
  return Math.round((met * 3.5 * weightKg) / 200 * durationMin);
}

export function progressPercent(value: number, goal: number): number {
  if (!goal || Number.isNaN(goal)) return 0;
  return clamp(Math.round((value / goal) * 100), 0, 100);
}

export function streakFromDates(dates: string[]): number {
  const unique = new Set(dates);
  let streak = 0;
  let cursor = todayISO();
  if (!unique.has(cursor)) {
    cursor = addDays(cursor, -1);
    if (!unique.has(cursor)) return 0;
  }
  while (unique.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export const GOAL_LABELS: Record<FitnessGoal, string> = {
  lose_weight: 'Lose weight',
  build_muscle: 'Build muscle',
  get_stronger: 'Get stronger',
  improve_endurance: 'Improve endurance',
  stay_active: 'Stay active',
};

export const DIET_LABELS: Record<string, string> = {
  balanced: 'Balanced',
  high_protein: 'High protein',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  keto: 'Keto',
};

export const LEVEL_LABELS: Record<FitnessLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const LOCATION_LABELS: Record<WorkoutLocation, string> = {
  gym: 'Gym',
  home: 'Home',
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary',
  light: 'Lightly active',
  moderate: 'Moderately active',
  active: 'Very active',
  very_active: 'Athlete',
};

export const MUSCLE_LABELS: Record<string, string> = {
  chest: 'Chest',
  back: 'Back',
  legs: 'Legs',
  shoulders: 'Shoulders',
  arms: 'Arms',
  core: 'Core',
  cardio: 'Cardio',
  full_body: 'Full body',
};

export function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function weekLabel(value: string): string {
  return `${formatShortDate(startOfWeek(value))} – ${formatShortDate(addDays(startOfWeek(value), 6))}`;
}

export function pct(part: number, whole: number): number {
  if (!whole) return 0;
  return clamp(Math.round((part / whole) * 100), 0, 100);
}

export function isoNow(): string {
  return new Date().toISOString();
}
