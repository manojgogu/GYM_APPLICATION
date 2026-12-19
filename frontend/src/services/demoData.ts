import { foodById } from '@/services/foodLibrary';
import { generateWorkoutPlan } from '@/services/workoutEngine';
import type {
  AuthAccount,
  ChatMessage,
  FitnessData,
  FitnessProfile,
  Food,
  MealEntry,
  MealType,
  PersonalRecord,
  UserSettings,
  WeightEntry,
  WorkoutLog,
} from '@/types/fitness';
import {
  addDays,
  calculateMacroTargets,
  estimateBurnedCalories,
  isoNow,
  round,
  todayISO,
  uid,
} from '@/utils/fitness';

export const DEMO_EMAIL = 'demo@fitsync.app';
export const DEMO_PASSWORD = 'demo1234';

export const DEMO_ACCOUNT: AuthAccount = {
  id: 'acct_demo',
  name: 'Alex Carter',
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
  createdAt: '2026-01-04T08:00:00.000Z',
};

export const DEFAULT_SETTINGS: UserSettings = {
  units: 'metric',
  workoutReminders: true,
  reminderTime: '07:00',
  mealReminders: true,
  weeklyReport: true,
  coachTone: 'supportive',
  sound: false,
  compactMode: false,
};

export function createDefaultProfile(
  account: Pick<AuthAccount, 'name' | 'email'>,
  overrides: Partial<FitnessProfile> = {},
): FitnessProfile {
  return {
    fullName: account.name,
    email: account.email,
    age: 28,
    gender: 'male',
    heightCm: 178,
    weightKg: 78,
    targetWeightKg: 75,
    fitnessLevel: 'beginner',
    location: 'home',
    activityLevel: 'moderate',
    equipment: ['bodyweight', 'dumbbells', 'bands'],
    dietaryPreference: 'balanced',
    goals: ['build_muscle'],
    weeklyGoal: 4,
    onboarded: false,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

function makeMeal(
  date: string,
  mealType: MealType,
  food: Food,
  quantity = 1,
): MealEntry {
  return {
    id: uid('meal'),
    date,
    mealType,
    name: food.name,
    foodId: food.id,
    serving: food.serving,
    quantity,
    calories: Math.round(food.calories * quantity),
    protein: round(food.protein * quantity, 1),
    carbs: round(food.carbs * quantity, 1),
    fat: round(food.fat * quantity, 1),
    createdAt: new Date().toISOString(),
  };
}

function buildDemoMeals(): MealEntry[] {
  const meals: MealEntry[] = [];
  const template: Array<{ type: MealType; foodId: string; quantity?: number }> = [
    { type: 'breakfast', foodId: 'overnight-oats' },
    { type: 'lunch', foodId: 'chicken-rice-bowl' },
    { type: 'snack', foodId: 'greek-yogurt' },
    { type: 'dinner', foodId: 'salmon-quinoa-bowl' },
  ];

  for (let offset = 13; offset >= 0; offset -= 1) {
    const date = addDays(todayISO(), -offset);
    const mealsForDay = offset === 0 ? template.slice(0, 3) : template;
    mealsForDay.forEach(({ type, foodId, quantity = 1 }) => {
      const food = foodById(foodId);
      if (food) meals.push(makeMeal(date, type, food, quantity));
    });
  }

  return meals;
}

function buildDemoWorkoutLogs(): WorkoutLog[] {
  const sessions: Array<{ daysAgo: number; title: string; duration: number; intensity: 'beginner' | 'intermediate' | 'advanced' }> = [
    { daysAgo: 1, title: 'Push Power', duration: 52, intensity: 'intermediate' },
    { daysAgo: 2, title: 'Engine Builder', duration: 36, intensity: 'intermediate' },
    { daysAgo: 4, title: 'Leg Day Build', duration: 48, intensity: 'intermediate' },
    { daysAgo: 5, title: 'Pull & Posture', duration: 44, intensity: 'intermediate' },
    { daysAgo: 7, title: 'Upper Body Strength', duration: 50, intensity: 'intermediate' },
    { daysAgo: 9, title: 'Lower Body Strength', duration: 46, intensity: 'intermediate' },
    { daysAgo: 11, title: 'Push Power', duration: 41, intensity: 'intermediate' },
    { daysAgo: 13, title: 'Engine Builder', duration: 30, intensity: 'intermediate' },
    { daysAgo: 15, title: 'Leg Day Build', duration: 49, intensity: 'intermediate' },
    { daysAgo: 17, title: 'Pull & Posture', duration: 45, intensity: 'intermediate' },
    { daysAgo: 20, title: 'Upper Body Strength', duration: 42, intensity: 'intermediate' },
    { daysAgo: 23, title: 'Conditioning Circuit', duration: 32, intensity: 'intermediate' },
    { daysAgo: 25, title: 'Lower Body Strength', duration: 47, intensity: 'intermediate' },
    { daysAgo: 28, title: 'Full Body Flow', duration: 43, intensity: 'intermediate' },
  ];

  return sessions.map((session) => {
    const date = addDays(todayISO(), -session.daysAgo);
    return {
      id: uid('log'),
      date,
      title: session.title,
      durationMin: session.duration,
      caloriesBurned: estimateBurnedCalories(session.duration, session.intensity, 79),
      completedAt: `${date}T07:30:00.000Z`,
    };
  });
}

function buildDemoWeights(): WeightEntry[] {
  const points = [84.6, 84.1, 83.4, 83.8, 82.9, 82.4, 82.6, 81.8, 81.4, 81.6, 80.9, 80.3, 80.1, 79.5];
  return points.map((weightKg, index) => ({
    id: uid('weight'),
    date: addDays(todayISO(), -(points.length - 1 - index) * 6),
    weightKg,
    bodyFat: round(22.5 - index * 0.18, 1),
  }));
}

function buildDemoRecords(): PersonalRecord[] {
  return [
    { id: uid('pr'), exercise: 'Bench Press', value: 95, unit: 'kg', reps: 5, date: addDays(todayISO(), -16) },
    { id: uid('pr'), exercise: 'Back Squat', value: 135, unit: 'kg', reps: 5, date: addDays(todayISO(), -9) },
    { id: uid('pr'), exercise: 'Deadlift', value: 165, unit: 'kg', reps: 3, date: addDays(todayISO(), -23) },
    { id: uid('pr'), exercise: 'Pull-Ups', value: 14, unit: 'reps', date: addDays(todayISO(), -5) },
  ];
}

export function welcomeMessage(name: string): ChatMessage {
  const firstName = name.split(' ')[0] || 'athlete';
  return {
    id: uid('msg'),
    role: 'coach',
    content: `Hey ${firstName} — I'm your FitSync coach. I can help you plan training, dial in nutrition and stay consistent. Ask me about today's workout, protein targets, recovery, or how to break a plateau.`,
    createdAt: isoNow(),
  };
}

export function createDemoProfile(): FitnessProfile {
  return createDefaultProfile(DEMO_ACCOUNT, {
    age: 29,
    gender: 'male',
    heightCm: 178,
    weightKg: 79.5,
    targetWeightKg: 75,
    fitnessLevel: 'intermediate',
    location: 'gym',
    activityLevel: 'moderate',
    equipment: ['bodyweight', 'dumbbells', 'barbell', 'machines', 'pullup_bar', 'kettlebell'],
    dietaryPreference: 'high_protein',
    goals: ['build_muscle', 'lose_weight'],
    weeklyGoal: 5,
    onboarded: true,
  });
}

export function createDemoData(): FitnessData {
  const profile = createDemoProfile();
  const targets = calculateMacroTargets(profile);
  const plannedWorkouts = generateWorkoutPlan(profile, {
    daysPerWeek: 5,
    durationMin: 50,
    startDate: todayISO(),
  });

  return {
    profile,
    targets,
    meals: buildDemoMeals(),
    plannedWorkouts,
    workoutLogs: buildDemoWorkoutLogs(),
    weightEntries: buildDemoWeights(),
    personalRecords: buildDemoRecords(),
    chat: [
      welcomeMessage(profile.fullName),
      {
        id: uid('msg'),
        role: 'coach',
        content:
          'Quick read on your week: you hit 3 sessions already and your protein is averaging close to target. Keep the 500 kcal deficit gentle and prioritize sleep before adding more volume. Want me to adjust your weekend plan?',
        createdAt: isoNow(),
      },
    ],
    settings: DEFAULT_SETTINGS,
    waterByDate: { [todayISO()]: 1500 },
  };
}

export function createInitialData(account: AuthAccount): FitnessData {
  const profile = createDefaultProfile(account);
  return {
    profile,
    targets: calculateMacroTargets(profile),
    meals: [],
    plannedWorkouts: [],
    workoutLogs: [],
    weightEntries: [],
    personalRecords: [],
    chat: [welcomeMessage(profile.fullName)],
    settings: DEFAULT_SETTINGS,
    waterByDate: {},
  };
}
