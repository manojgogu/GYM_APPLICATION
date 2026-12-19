import type { FitnessData } from '@/types/fitness';
import {
  addDays,
  daysBetween,
  pct,
  round,
  startOfWeek,
  todayISO,
  weekdayLong,
  weekdayShort,
} from '@/utils/fitness';

export interface CoachInsight {
  id: string;
  title: string;
  body: string;
  tone: 'positive' | 'warning' | 'neutral';
  action?: { label: string; to: string };
}

export interface WeeklySummary {
  sessions: number;
  target: number;
  adherence: number;
  burned: number;
  averageCalories: number;
  averageProtein: number;
  proteinToday: number;
  caloriesToday: number;
  weightChange: number | null;
  latestWeight: number | null;
  streakDays: number;
}

export function weeklySummary(data: FitnessData): WeeklySummary {
  const weekStart = startOfWeek(todayISO());
  const today = todayISO();
  const weekLogs = data.workoutLogs.filter((log) => log.date >= weekStart && log.date <= today);
  const last7 = Array.from({ length: 7 }, (_, index) => addDays(today, -index));

  const mealsLast7 = data.meals.filter((meal) => last7.includes(meal.date));
  const daysWithMeals = new Set(mealsLast7.map((meal) => meal.date)).size || 1;
  const totalCalories = mealsLast7.reduce((sum, meal) => sum + meal.calories, 0);
  const totalProtein = mealsLast7.reduce((sum, meal) => sum + meal.protein, 0);
  const todayMeals = data.meals.filter((meal) => meal.date === today);

  const entries = data.weightEntries;
  const first = entries[0];
  const last = entries[entries.length - 1];
  const weightChange = first && last ? round(last.weightKg - first.weightKg, 1) : null;

  let streakDays = 0;
  let cursor = today;
  const workoutDates = new Set(data.workoutLogs.map((log) => log.date));
  if (!workoutDates.has(cursor)) cursor = addDays(cursor, -1);
  while (workoutDates.has(cursor)) {
    streakDays += 1;
    cursor = addDays(cursor, -1);
  }

  return {
    sessions: weekLogs.length,
    target: data.profile.weeklyGoal,
    adherence: pct(weekLogs.length, data.profile.weeklyGoal),
    burned: weekLogs.reduce((sum, log) => sum + log.caloriesBurned, 0),
    averageCalories: Math.round(totalCalories / daysWithMeals),
    averageProtein: Math.round(totalProtein / daysWithMeals),
    proteinToday: Math.round(todayMeals.reduce((sum, meal) => sum + meal.protein, 0)),
    caloriesToday: Math.round(todayMeals.reduce((sum, meal) => sum + meal.calories, 0)),
    weightChange,
    latestWeight: last?.weightKg ?? data.profile.weightKg,
    streakDays,
  };
}

export function generateCoachInsights(data: FitnessData): CoachInsight[] {
  const summary = weeklySummary(data);
  const insights: CoachInsight[] = [];
  const today = todayISO();
  const nextWorkout = data.plannedWorkouts.find(
    (workout) => workout.date >= today && !workout.completed && !workout.title.startsWith('Rest'),
  );

  if (summary.sessions >= summary.target) {
    insights.push({
      id: 'consistency',
      title: 'Weekly target secured',
      body: `${summary.sessions} sessions complete against a ${summary.target}-session goal. Protect the win with an easy recovery day instead of adding volume.`,
      tone: 'positive',
      action: { label: 'View schedule', to: '/schedule' },
    });
  } else {
    const remaining = summary.target - summary.sessions;
    insights.push({
      id: 'consistency',
      title: `${remaining} session${remaining === 1 ? '' : 's'} left this week`,
      body:
        summary.sessions === 0
          ? 'Nothing logged yet this week. One focused 30-minute session is enough to restart momentum — pick the next workout on your plan.'
          : `You are ${summary.sessions} of ${summary.target} sessions in. Prioritize ${nextWorkout?.title ?? 'your next planned session'} and keep the rest of the week simple.`,
      tone: 'warning',
      action: { label: nextWorkout ? 'Open next workout' : 'Build a plan', to: nextWorkout ? '/schedule' : '/planner' },
    });
  }

  const proteinGap = data.targets.protein - summary.proteinToday;
  if (proteinGap > 25) {
    insights.push({
      id: 'protein',
      title: `${Math.round(proteinGap)} g protein still to go`,
      body: `You are at ${summary.proteinToday} g of ${data.targets.protein} g today. A whey shake or 170 g Greek yogurt closes roughly half the gap without a heavy meal.`,
      tone: 'warning',
      action: { label: 'Log a meal', to: '/nutrition' },
    });
  } else {
    insights.push({
      id: 'protein',
      title: 'Protein pacing is on track',
      body: `${summary.proteinToday} g logged so far with a ${data.targets.protein} g target. Spread the remainder across 1–2 feedings for better recovery.`,
      tone: 'positive',
      action: { label: 'Open nutrition', to: '/nutrition' },
    });
  }

  if (summary.weightChange !== null && Math.abs(summary.weightChange) >= 0.3) {
    const direction = summary.weightChange < 0 ? 'down' : 'up';
    const ratePerWeek = round(
      Math.abs(summary.weightChange) / Math.max(1, daysBetween(data.weightEntries[0].date, data.weightEntries[data.weightEntries.length - 1].date) / 7),
      1,
    );
    insights.push({
      id: 'weight',
      title: `Trending ${direction} ${Math.abs(summary.weightChange)} kg`,
      body: `Your logged weight is ${direction} ${Math.abs(summary.weightChange)} kg across the recorded period — about ${ratePerWeek} kg per week. ${ratePerWeek > 1 ? 'That is aggressive; consider adding 150–200 kcal to protect training quality.' : 'A sustainable pace. Keep calories and steps steady for another 1–2 weeks before adjusting.'}`,
      tone: 'neutral',
      action: { label: 'Review progress', to: '/progress' },
    });
  } else {
    insights.push({
      id: 'weight',
      title: 'Weight trend needs one more data point',
      body: 'Log your weight this week so the coach can separate real trend from daily fluctuation. Morning, post-bathroom, same scale is ideal.',
      tone: 'neutral',
      action: { label: 'Log weight', to: '/progress' },
    });
  }

  return insights;
}

function foodSuggestion(data: FitnessData): string {
  switch (data.profile.dietaryPreference) {
    case 'vegan':
      return 'Try 150 g firm tofu or a soy protein shake';
    case 'vegetarian':
      return 'Try 170 g Greek yogurt with berries or 3 eggs';
    case 'keto':
      return 'Try salmon, eggs or a scoop of low-carb protein';
    default:
      return 'Try 170 g Greek yogurt, a whey shake or 150 g chicken breast';
  }
}

export function generateCoachReply(question: string, data: FitnessData): string {
  const text = question.toLowerCase();
  const summary = weeklySummary(data);
  const tomorrow = weekdayLong(addDays(todayISO(), 1));
  const nextWorkout = data.plannedWorkouts.find(
    (workout) => workout.date >= todayISO() && !workout.completed && !workout.title.startsWith('Rest'),
  );
  const firstName = data.profile.fullName.split(' ')[0] || 'athlete';

  if (/(protein|macro|nutrition|diet|meal|eat|food)/.test(text)) {
    const remaining = Math.max(0, data.targets.calories - summary.caloriesToday);
    const proteinRemaining = Math.max(0, data.targets.protein - summary.proteinToday);
    return `You have about ${remaining} kcal and ${Math.round(proteinRemaining)} g protein left today. ${foodSuggestion(data)}. Keep fat within roughly ${data.targets.fat} g and let carbs fill the rest around training. Your 7-day average is ${summary.averageProtein} g protein and ${summary.averageCalories} kcal — ${summary.averageProtein >= data.targets.protein - 15 ? 'that is close enough to target to support recovery.' : 'a little more protein at breakfast would make the daily target easier.'}`;
  }

  if (/(weight|scale|plateau|fat|bulk|cut|lose|gain)/.test(text)) {
    if (summary.weightChange === null) {
      return `I need at least one weigh-in before I can read your trend. Log your morning weight on the Progress page. For now, stay within ${data.targets.calories} kcal and ${data.targets.protein} g protein, and judge progress by weekly averages rather than a single day.`;
    }
    const weeklyRate = round(summary.weightChange / Math.max(1, data.weightEntries.length / 2), 2);
    return `Your logged weight has moved ${summary.weightChange > 0 ? '+' : ''}${summary.weightChange} kg. A useful rule: if the 7-day average has not moved for 2–3 weeks, change one variable — add or remove 150–200 kcal, or add 1,500–2,000 daily steps. Do not change both at once. ${weeklyRate > 1 ? 'Your current rate looks faster than needed; protect muscle by keeping protein high and sleep consistent.' : 'The current pace is reasonable — stay patient and keep lifting heavy.'}`;
  }

  if (/(sore|recover|rest|sleep|tired|injur|pain)/.test(text)) {
    return `Recovery is part of the program. ${summary.sessions >= summary.target ? 'You have already hit your weekly target, so take the easy day without guilt.' : 'If soreness is mild, use a mobility session or zone-2 walk rather than another hard lift.'} Aim for 7–9 hours of sleep, ${data.targets.waterMl} ml water, and keep protein near ${data.targets.protein} g. Sharp joint pain is a stop signal — rest it and seek professional advice if it persists.`;
  }

  if (/(workout|training|train|exercise|lift|session|gym|plan)/.test(text)) {
    if (!nextWorkout) {
      return `You do not have an upcoming session saved. Open the Workout Planner and generate a fresh week around your ${data.profile.weeklyGoal}-day target. I would start with ${data.profile.location === 'gym' ? 'a full-body session using compound lifts' : 'a full-body bodyweight circuit with 3–4 sets per movement'} and keep the first session at RPE 7.`;
    }
    return `Your next session is ${nextWorkout.title} on ${weekdayShort(nextWorkout.date)} — ${nextWorkout.durationMin} minutes, ${nextWorkout.exercises.length} exercises. Prioritize the first two movements while fresh, rest ${nextWorkout.exercises[0]?.restSec ?? 90} seconds on the big lifts, and leave 1–2 reps in reserve. ${summary.sessions === 0 ? 'Treat today as a restart, not a test.' : 'Consistency is already there; execution quality is the next lever.'}`;
  }

  if (/(motivat|lazy|quit|hard|struggl|discipline)/.test(text)) {
    return `Momentum beats motivation. You are on a ${summary.streakDays}-day logging streak and have completed ${summary.sessions} session${summary.sessions === 1 ? '' : 's'} this week. Make today's version small: ${nextWorkout ? `start ${nextWorkout.title} and commit to the warm-up plus two exercises` : 'a 15-minute walk and one healthy meal'}. You are allowed to finish early — starting is the skill we are training.`;
  }

  if (/(form|technique|squat|deadlift|push.?up|posture)/.test(text)) {
    return `Use the Form Analyzer to upload a side-on clip with your whole body in frame and one set per video. For squats, check three things: knees track over toes, hip crease reaches depth without losing your brace, and descent stays controlled for 2–3 seconds. The analyzer only returns real results when the pose backend is connected — otherwise it clearly shows a sample demo.`;
  }

  if (/(schedule|calendar|tomorrow|week|busy|time)/.test(text)) {
    return `${tomorrow} is a good checkpoint. You have ${Math.max(0, summary.target - summary.sessions)} session${summary.target - summary.sessions === 1 ? '' : 's'} left toward this week's goal. Put the session in your calendar now, choose a 30–45 minute version, and protect the time like a meeting. Short and completed always beats long and skipped.`;
  }

  if (/(water|hydrat)/.test(text)) {
    const water = data.waterByDate[todayISO()] ?? 0;
    return `You have logged ${water} ml of a ${data.targets.waterMl} ml target today. Add 500 ml now, then another 500 ml around your workout. Urine should be pale straw — that is a better daily check than forcing a fixed number.`;
  }

  return `Here is your snapshot, ${firstName}: ${summary.sessions}/${summary.target} sessions this week, ${summary.proteinToday}g protein today, and a ${summary.weightChange === null ? 'weight trend that still needs data' : `${summary.weightChange > 0 ? '+' : ''}${summary.weightChange} kg weight trend`}. The highest-leverage next step is ${summary.sessions < summary.target ? 'completing the next scheduled session' : 'maintaining protein and sleep while recovery holds'}. Ask me about training, nutrition, recovery, plateaus or your schedule and I will get specific.`;
}
