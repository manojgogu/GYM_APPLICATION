export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type WorkoutLocation = 'gym' | 'home';
export type FitnessGoal =
  | 'lose_weight'
  | 'build_muscle'
  | 'get_stronger'
  | 'improve_endurance'
  | 'stay_active';
export type DietPreference = 'balanced' | 'high_protein' | 'vegetarian' | 'vegan' | 'keto';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Equipment =
  | 'bodyweight'
  | 'dumbbells'
  | 'barbell'
  | 'bands'
  | 'machines'
  | 'kettlebell'
  | 'pullup_bar';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type MuscleGroup = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core' | 'cardio' | 'full_body';
export type FoodCategory = 'protein' | 'carbs' | 'fats' | 'fruit' | 'veg' | 'dairy' | 'snack' | 'meal';

export interface FitnessProfile {
  fullName: string;
  email: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  fitnessLevel: FitnessLevel;
  location: WorkoutLocation;
  activityLevel: ActivityLevel;
  equipment: Equipment[];
  dietaryPreference: DietPreference;
  goals: FitnessGoal[];
  weeklyGoal: number;
  onboarded: boolean;
  createdAt: string;
}

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  waterMl: number;
}

export interface Food {
  id: string;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  category: FoodCategory;
  emoji: string;
}

export interface MealEntry {
  id: string;
  date: string;
  mealType: MealType;
  name: string;
  foodId?: string;
  serving: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  createdAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  muscle: MuscleGroup;
  equipment: Equipment;
  location: WorkoutLocation | 'both';
  difficulty: FitnessLevel;
  sets: number;
  reps: string;
  restSec: number;
  instructions: string;
  cues: string[];
}

export interface PlanExercise {
  exerciseId: string;
  name: string;
  muscle: MuscleGroup;
  sets: number;
  reps: string;
  restSec: number;
}

export interface PlannedWorkout {
  id: string;
  date: string;
  title: string;
  focus: string;
  durationMin: number;
  difficulty: FitnessLevel;
  location: WorkoutLocation;
  exercises: PlanExercise[];
  completed: boolean;
  completedAt?: string;
  source: 'coach' | 'custom' | 'starter';
}

export interface WorkoutLog {
  id: string;
  date: string;
  workoutId?: string;
  title: string;
  durationMin: number;
  caloriesBurned: number;
  completedAt: string;
}

export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
  bodyFat?: number;
}

export interface PersonalRecord {
  id: string;
  exercise: string;
  value: number;
  unit: 'kg' | 'reps' | 'sec';
  reps?: number;
  date: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'coach';
  content: string;
  createdAt: string;
}

export interface UserSettings {
  units: 'metric' | 'imperial';
  workoutReminders: boolean;
  reminderTime: string;
  mealReminders: boolean;
  weeklyReport: boolean;
  coachTone: 'supportive' | 'direct' | 'analytical';
  sound: boolean;
  compactMode: boolean;
}

export interface FitnessData {
  profile: FitnessProfile;
  targets: MacroTargets;
  meals: MealEntry[];
  plannedWorkouts: PlannedWorkout[];
  workoutLogs: WorkoutLog[];
  weightEntries: WeightEntry[];
  personalRecords: PersonalRecord[];
  chat: ChatMessage[];
  settings: UserSettings;
  waterByDate: Record<string, number>;
}

export interface AuthAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface StoredSession {
  userId: string;
}

export type AnalysisStatus = 'idle' | 'uploading' | 'analyzing' | 'unavailable' | 'demo' | 'complete' | 'error';

export interface PoseLandmark {
  name?: string;
  x: number;
  y: number;
  visibility: number;
}

export interface FormFeedback {
  id: string;
  label: string;
  status: 'good' | 'warning' | 'critical';
  detail: string;
  correction: string;
}

export interface FormAnalysisResult {
  id: string;
  exercise: string;
  source: 'backend' | 'demo';
  score: number;
  repsDetected: number;
  tempo: string;
  landmarks: PoseLandmark[];
  feedback: FormFeedback[];
  summary: string;
  demo: boolean;
  createdAt: string;
}
