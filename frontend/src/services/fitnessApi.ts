import type {
  ChatMessage,
  FitnessProfile,
  MacroTargets,
  MealEntry,
  PlannedWorkout,
  WeightEntry,
  WorkoutLog,
} from '@/types/fitness';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api';

export class FitnessApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'FitnessApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE.replace(/\/$/, '')}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const payload = (await response.json()) as { message?: string };
      if (payload.message) message = payload.message;
    } catch {
      // Non-JSON error bodies fall back to the status message.
    }
    throw new FitnessApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;

  const body = (await response.json()) as { data?: T } | T;
  if (body && typeof body === 'object' && 'data' in body) {
    return (body as { data: T }).data;
  }
  return body as T;
}

export interface ProgressSummary {
  weightChange: number;
  workoutsThisWeek: number;
  averageCalories: number;
  averageProtein: number;
  streak: number;
}

export const fitnessApi = {
  getProfile: () => request<FitnessProfile>('/fitness/profile'),
  updateProfile: (profile: Partial<FitnessProfile>) =>
    request<FitnessProfile>('/fitness/profile', { method: 'PUT', body: JSON.stringify(profile) }),
  getTargets: () => request<MacroTargets>('/fitness/targets'),
  getWorkoutPlan: () => request<PlannedWorkout[]>('/fitness/workouts/plan'),
  saveWorkoutPlan: (workouts: PlannedWorkout[]) =>
    request<PlannedWorkout[]>('/fitness/workouts/plan', {
      method: 'POST',
      body: JSON.stringify({ workouts }),
    }),
  completeWorkout: (workoutId: string) =>
    request<WorkoutLog>(`/fitness/workouts/${workoutId}/complete`, { method: 'POST' }),
  getMeals: (date: string) => request<MealEntry[]>(`/fitness/nutrition/meals?date=${date}`),
  logMeal: (meal: MealEntry) =>
    request<MealEntry>('/fitness/nutrition/meals', { method: 'POST', body: JSON.stringify(meal) }),
  deleteMeal: (mealId: string) =>
    request<void>(`/fitness/nutrition/meals/${mealId}`, { method: 'DELETE' }),
  getWeightHistory: () => request<WeightEntry[]>('/fitness/progress/weight'),
  addWeight: (entry: WeightEntry) =>
    request<WeightEntry>('/fitness/progress/weight', { method: 'POST', body: JSON.stringify(entry) }),
  getProgressSummary: () => request<ProgressSummary>('/fitness/progress/summary'),
  getCoachHistory: () => request<ChatMessage[]>('/fitness/coach/messages'),
  sendCoachMessage: (content: string) =>
    request<ChatMessage>('/fitness/coach/messages', {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
  checkAiHealth: () =>
    request<{ available: boolean; model?: string }>('/ai/health').catch(() => ({
      available: false,
    })),
};
