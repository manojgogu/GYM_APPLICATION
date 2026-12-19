import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useFitnessAuth } from '@/context/FitnessAuthContext';
import { DEFAULT_SETTINGS, DEMO_EMAIL, createDemoData, createInitialData } from '@/services/demoData';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/services/storage';
import { estimateWorkoutBurn, generateWorkoutPlan } from '@/services/workoutEngine';
import type {
  ChatMessage,
  FitnessData,
  FitnessProfile,
  MealEntry,
  PersonalRecord,
  PlannedWorkout,
  UserSettings,
  WeightEntry,
} from '@/types/fitness';
import { calculateMacroTargets, isoNow, todayISO } from '@/utils/fitness';

interface FitnessDataValue {
  data: FitnessData | null;
  loading: boolean;
  updateProfile: (patch: Partial<FitnessProfile>) => void;
  completeOnboarding: (patch: Partial<FitnessProfile>) => void;
  savePlan: (workouts: PlannedWorkout[]) => void;
  generatePlan: (durationMin?: number, daysPerWeek?: number) => PlannedWorkout[];
  addMeal: (meal: MealEntry) => void;
  removeMeal: (id: string) => void;
  addWater: (amount: number, date?: string) => void;
  toggleWorkoutComplete: (id: string) => void;
  addPlannedWorkout: (workout: PlannedWorkout) => void;
  removePlannedWorkout: (id: string) => void;
  addWeight: (entry: WeightEntry) => void;
  addPersonalRecord: (record: PersonalRecord) => void;
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetData: () => void;
}

const FitnessDataContext = createContext<FitnessDataValue | undefined>(undefined);

function normalizeData(data: FitnessData): FitnessData {
  return {
    ...data,
    profile: data.profile,
    targets: data.targets ?? calculateMacroTargets(data.profile),
    meals: data.meals ?? [],
    plannedWorkouts: data.plannedWorkouts ?? [],
    workoutLogs: data.workoutLogs ?? [],
    weightEntries: data.weightEntries ?? [],
    personalRecords: data.personalRecords ?? [],
    chat: data.chat ?? [],
    settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) },
    waterByDate: data.waterByDate ?? {},
  };
}

export function FitnessDataProvider({ children }: { children: ReactNode }) {
  const { user } = useFitnessAuth();
  const [data, setData] = useState<FitnessData | null>(null);
  const [loading, setLoading] = useState(true);
  const activeUserId = useRef<string | null>(null);

  useEffect(() => {
    if (!user) {
      activeUserId.current = null;
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const key = STORAGE_KEYS.data(user.id);
    const timer = window.setTimeout(() => {
      const stored = readStorage<FitnessData | null>(key, null);
      const isDemo = user.email.toLowerCase() === DEMO_EMAIL;
      const initial = stored?.profile
        ? normalizeData(stored)
        : isDemo
          ? createDemoData()
          : createInitialData(user);
      activeUserId.current = user.id;
      setData(initial);
      setLoading(false);
    }, 340);

    return () => window.clearTimeout(timer);
  }, [user]);

  useEffect(() => {
    if (!data || loading || !activeUserId.current) return;
    writeStorage(STORAGE_KEYS.data(activeUserId.current), data);
  }, [data, loading]);

  const updateProfile = useCallback((patch: Partial<FitnessProfile>) => {
    setData((current) => {
      if (!current) return current;
      const profile = { ...current.profile, ...patch };
      return { ...current, profile, targets: calculateMacroTargets(profile) };
    });
  }, []);

  const completeOnboarding = useCallback((patch: Partial<FitnessProfile>) => {
    setData((current) => {
      if (!current) return current;
      const profile: FitnessProfile = { ...current.profile, ...patch, onboarded: true };
      const starterPlan = generateWorkoutPlan(profile, {
        daysPerWeek: profile.weeklyGoal,
        durationMin: 45,
        startDate: todayISO(),
      });
      const hasWeight = current.weightEntries.length > 0;
      const weightEntries = hasWeight
        ? current.weightEntries
        : [
            {
              id: `weight_${Date.now()}`,
              date: todayISO(),
              weightKg: profile.weightKg,
            },
          ];
      return {
        ...current,
        profile,
        targets: calculateMacroTargets(profile),
        plannedWorkouts: [...starterPlan, ...current.plannedWorkouts.filter((item) => item.source === 'custom')],
        weightEntries,
      };
    });
  }, []);

  const savePlan = useCallback((workouts: PlannedWorkout[]) => {
    setData((current) => {
      if (!current) return current;
      const custom = current.plannedWorkouts.filter((workout) => workout.source === 'custom');
      return { ...current, plannedWorkouts: [...workouts, ...custom] };
    });
  }, []);

  const generatePlan = useCallback(
    (durationMin?: number, daysPerWeek?: number) => {
      if (!data) return [];
      return generateWorkoutPlan(data.profile, {
        daysPerWeek: daysPerWeek ?? data.profile.weeklyGoal,
        durationMin: durationMin ?? 45,
        location: data.profile.location,
        level: data.profile.fitnessLevel,
        goal: data.profile.goals[0] ?? 'build_muscle',
        equipment: data.profile.equipment,
        startDate: todayISO(),
      });
    },
    [data],
  );

  const addMeal = useCallback((meal: MealEntry) => {
    setData((current) =>
      current ? { ...current, meals: [meal, ...current.meals] } : current,
    );
  }, []);

  const removeMeal = useCallback((id: string) => {
    setData((current) =>
      current ? { ...current, meals: current.meals.filter((meal) => meal.id !== id) } : current,
    );
  }, []);

  const addWater = useCallback((amount: number, date = todayISO()) => {
    setData((current) => {
      if (!current) return current;
      const currentAmount = current.waterByDate[date] ?? 0;
      return {
        ...current,
        waterByDate: {
          ...current.waterByDate,
          [date]: Math.max(0, Math.min(6000, currentAmount + amount)),
        },
      };
    });
  }, []);

  const toggleWorkoutComplete = useCallback((id: string) => {
    setData((current) => {
      if (!current) return current;
      const workout = current.plannedWorkouts.find((item) => item.id === id);
      if (!workout) return current;

      if (workout.completed) {
        return {
          ...current,
          plannedWorkouts: current.plannedWorkouts.map((item) =>
            item.id === id ? { ...item, completed: false, completedAt: undefined } : item,
          ),
          workoutLogs: current.workoutLogs.filter((log) => log.workoutId !== id),
        };
      }

      const completedAt = isoNow();
      const log = {
        id: `log_${Date.now()}`,
        date: workout.date,
        workoutId: workout.id,
        title: workout.title,
        durationMin: workout.durationMin,
        caloriesBurned: estimateWorkoutBurn(workout, current.profile.weightKg),
        completedAt,
      };

      return {
        ...current,
        plannedWorkouts: current.plannedWorkouts.map((item) =>
          item.id === id ? { ...item, completed: true, completedAt } : item,
        ),
        workoutLogs: [log, ...current.workoutLogs],
      };
    });
  }, []);

  const addPlannedWorkout = useCallback((workout: PlannedWorkout) => {
    setData((current) =>
      current
        ? {
            ...current,
            plannedWorkouts: [...current.plannedWorkouts, workout].sort((a, b) =>
              a.date.localeCompare(b.date),
            ),
          }
        : current,
    );
  }, []);

  const removePlannedWorkout = useCallback((id: string) => {
    setData((current) =>
      current
        ? {
            ...current,
            plannedWorkouts: current.plannedWorkouts.filter((item) => item.id !== id),
            workoutLogs: current.workoutLogs.filter((log) => log.workoutId !== id),
          }
        : current,
    );
  }, []);

  const addWeight = useCallback((entry: WeightEntry) => {
    setData((current) => {
      if (!current) return current;
      const others = current.weightEntries.filter((item) => item.date !== entry.date);
      const weightEntries = [...others, entry].sort((a, b) => a.date.localeCompare(b.date));
      const latest = weightEntries[weightEntries.length - 1];
      const profile = latest ? { ...current.profile, weightKg: latest.weightKg } : current.profile;
      return {
        ...current,
        weightEntries,
        profile,
        targets: calculateMacroTargets(profile),
      };
    });
  }, []);

  const addPersonalRecord = useCallback((record: PersonalRecord) => {
    setData((current) => {
      if (!current) return current;
      const existing = current.personalRecords.filter((item) => item.exercise !== record.exercise);
      return { ...current, personalRecords: [record, ...existing] };
    });
  }, []);

  const addChatMessage = useCallback((message: ChatMessage) => {
    setData((current) =>
      current ? { ...current, chat: [...current.chat, message] } : current,
    );
  }, []);

  const clearChat = useCallback(() => {
    setData((current) => {
      if (!current) return current;
      return {
        ...current,
        chat: [
          {
            id: `msg_${Date.now()}`,
            role: 'coach',
            content: `Fresh start. What would you like to work on today, ${current.profile.fullName.split(' ')[0]}?`,
            createdAt: isoNow(),
          },
        ],
      };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setData((current) =>
      current ? { ...current, settings: { ...current.settings, ...patch } } : current,
    );
  }, []);

  const resetData = useCallback(() => {
    if (!user) return;
    const isDemo = user.email.toLowerCase() === DEMO_EMAIL;
    const next = isDemo ? createDemoData() : createInitialData(user);
    setData(next);
    writeStorage(STORAGE_KEYS.data(user.id), next);
  }, [user]);

  const value = useMemo<FitnessDataValue>(
    () => ({
      data,
      loading,
      updateProfile,
      completeOnboarding,
      savePlan,
      generatePlan,
      addMeal,
      removeMeal,
      addWater,
      toggleWorkoutComplete,
      addPlannedWorkout,
      removePlannedWorkout,
      addWeight,
      addPersonalRecord,
      addChatMessage,
      clearChat,
      updateSettings,
      resetData,
    }),
    [
      data,
      loading,
      updateProfile,
      completeOnboarding,
      savePlan,
      generatePlan,
      addMeal,
      removeMeal,
      addWater,
      toggleWorkoutComplete,
      addPlannedWorkout,
      removePlannedWorkout,
      addWeight,
      addPersonalRecord,
      addChatMessage,
      clearChat,
      updateSettings,
      resetData,
    ],
  );

  return <FitnessDataContext.Provider value={value}>{children}</FitnessDataContext.Provider>;
}

export function useFitnessData() {
  const context = useContext(FitnessDataContext);
  if (!context) throw new Error('useFitnessData must be used within FitnessDataProvider');
  return context;
}
