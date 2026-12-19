import { useMemo, useState } from 'react';
import {
  Apple,
  CalendarDays,
  Check,
  Droplets,
  Flame,
  Info,
  Minus,
  Plus,
  Repeat2,
  Sparkles,
  Trash2,
  TrendingUp,
  Utensils,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { PageHeader } from '@/components/fitness/PageHeader';
import { GlassCard, CardHeader } from '@/components/fitness/Card';
import { Button } from '@/components/fitness/Button';
import { StatTile } from '@/components/fitness/StatTile';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { ProgressRing } from '@/components/fitness/ProgressRing';
import { MacroBar } from '@/components/fitness/MacroBar';
import { ChartTooltip } from '@/components/fitness/ChartTooltip';
import { MealLogModal } from '@/components/fitness/MealLogModal';
import { SegmentedControl } from '@/components/fitness/SegmentedControl';
import { FOODS, MEAL_PLANS, MEAL_TYPES, foodById } from '@/services/foodLibrary';
import type { Food, MealEntry, MealType } from '@/types/fitness';
import {
  DIET_LABELS,
  addDays,
  cn,
  formatNumber,
  lastNDays,
  pct,
  round,
  todayISO,
  uid,
  weekdayShort,
} from '@/utils/fitness';

type ChartMetric = 'calories' | 'protein';

const TONE_CLASSES = {
  good: 'border-mint-400/20 bg-mint-400/[0.05]',
  warn: 'border-amber-400/20 bg-amber-400/[0.05]',
  info: 'border-sky-400/20 bg-sky-400/[0.05]',
};

export default function NutritionPage() {
  const { data, addMeal, removeMeal, addWater } = useFitnessData();
  const toast = useFitnessToast();
  const [mealOpen, setMealOpen] = useState(false);
  const [mealModalType, setMealModalType] = useState<MealType | undefined>();
  const [metric, setMetric] = useState<ChartMetric>('calories');

  const today = todayISO();
  const yesterday = addDays(today, -1);

  const computed = useMemo(() => {
    if (!data) return null;
    const todayMeals = data.meals
      .filter((meal) => meal.date === today)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const consumed = todayMeals.reduce(
      (totals, meal) => ({
        calories: totals.calories + meal.calories,
        protein: totals.protein + meal.protein,
        carbs: totals.carbs + meal.carbs,
        fat: totals.fat + meal.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );
    const water = data.waterByDate[today] ?? 0;
    const days = lastNDays(7);
    const chartData = days.map((date) => {
      const meals = data.meals.filter((meal) => meal.date === date);
      return {
        date,
        day: weekdayShort(date),
        calories: meals.reduce((sum, meal) => sum + meal.calories, 0),
        protein: Math.round(meals.reduce((sum, meal) => sum + meal.protein, 0)),
        isToday: date === today,
      };
    });
    const yesterdayMeals = data.meals.filter((meal) => meal.date === yesterday);
    const plan = MEAL_PLANS[data.profile.dietaryPreference];
    const planMeals = plan.meals.flatMap((item) => {
      const food = foodById(item.foodId);
      return food ? [{ ...item, food }] : [];
    });
    const weekAverage = Math.round(
      chartData.reduce((sum, day) => sum + day.calories, 0) / chartData.filter((day) => day.calories > 0).length || 0,
    );
    const daysTracked = chartData.filter((day) => day.calories > 0).length;

    return {
      todayMeals,
      consumed,
      water,
      chartData,
      yesterdayMeals,
      plan,
      planMeals,
      weekAverage: Number.isFinite(weekAverage) ? weekAverage : 0,
      daysTracked,
    };
  }, [data, today, yesterday]);

  if (!data || !computed) return null;

  const { todayMeals, consumed, water, chartData, yesterdayMeals, plan, planMeals, weekAverage, daysTracked } = computed;
  const { targets } = data;
  const over = consumed.calories > targets.calories;
  const remaining = Math.max(0, targets.calories - consumed.calories);
  const proteinGap = Math.max(0, targets.protein - consumed.protein);
  const caloriePercent = pct(consumed.calories, targets.calories);
  const waterPercent = pct(water, targets.waterMl);
  const metricTarget = metric === 'calories' ? targets.calories : targets.protein;
  const metricUnit = metric === 'calories' ? 'kcal' : 'g';

  const openMeal = (type?: MealType) => {
    setMealModalType(type);
    setMealOpen(true);
  };

  const buildMeal = (type: MealType, food: Food, quantity = 1): MealEntry => ({
    id: uid('meal'),
    date: today,
    mealType: type,
    name: food.name,
    foodId: food.id,
    serving: food.serving,
    quantity,
    calories: Math.round(food.calories * quantity),
    protein: round(food.protein * quantity, 1),
    carbs: round(food.carbs * quantity, 1),
    fat: round(food.fat * quantity, 1),
    createdAt: new Date().toISOString(),
  });

  const addPlanFood = (type: MealType, foodId: string) => {
    const food = foodById(foodId);
    if (!food) return;
    addMeal(buildMeal(type, food));
    toast.success(`${food.name} added to ${type}.`);
  };

  const addFullPlan = () => {
    planMeals.forEach((item) => addMeal(buildMeal(item.type, item.food)));
    toast.success(`${planMeals.length} meals from ${plan.name} added to today.`);
  };

  const copyYesterday = () => {
    if (yesterdayMeals.length === 0) {
      toast.info('No meals logged yesterday to repeat.');
      return;
    }
    yesterdayMeals.forEach((meal) =>
      addMeal({
        ...meal,
        id: uid('meal'),
        date: today,
        createdAt: new Date().toISOString(),
      }),
    );
    toast.success(`${yesterdayMeals.length} meals copied from yesterday.`);
  };

  const logWater = (amount: number) => {
    addWater(amount);
    toast.success(amount > 0 ? `${amount} ml water logged.` : `${Math.abs(amount)} ml removed.`);
  };

  const notes: Array<{ title: string; body: string; tone: keyof typeof TONE_CLASSES }> = [];
  if (over) {
    notes.push({
      title: 'Calories above target',
      body: `You are ${formatNumber(consumed.calories - targets.calories)} kcal over today. Do not skip your next meal to compensate — choose lean protein and vegetables, then return to normal tomorrow.`,
      tone: 'warn',
    });
  } else if (proteinGap > 25) {
    notes.push({
      title: `${Math.round(proteinGap)} g protein remaining`,
      body: `You have ${remaining} kcal of room. A whey shake, Greek yogurt or 150 g chicken would close most of the protein gap without overshooting calories.`,
      tone: 'warn',
    });
  } else {
    notes.push({
      title: 'Macros are tracking well',
      body: `${Math.round(consumed.protein)} g protein and ${formatNumber(consumed.calories)} kcal logged. Keep your remaining meal protein-forward to finish the day strong.`,
      tone: 'good',
    });
  }
  if (water < targets.waterMl * 0.5) {
    notes.push({
      title: 'Hydration is behind',
      body: `${formatNumber(water)} of ${formatNumber(targets.waterMl)} ml logged. Add 500 ml now and another 500 ml around training.`,
      tone: 'info',
    });
  } else {
    notes.push({
      title: 'Hydration on pace',
      body: `${formatNumber(water)} ml logged today. Keep sipping through the afternoon rather than catching up at night.`,
      tone: 'good',
    });
  }
  notes.push({
    title: `${DIET_LABELS[data.profile.dietaryPreference]} plan ready`,
    body:
      daysTracked >= 3
        ? `Your 7-day average is ${formatNumber(weekAverage)} kcal. Compare that with your ${formatNumber(targets.calories)} kcal target and adjust portions — not whole food groups.`
        : 'Log a few full days to unlock a reliable weekly average. One day of data is noise, not a trend.',
    tone: 'info',
  });

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Fuel the work"
        title="Nutrition coach"
        description="Track meals, hit your macros and let the coach turn your intake into a simple daily decision."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<Repeat2 className="h-3.5 w-3.5" />} onClick={copyYesterday}>
              Repeat yesterday
            </Button>
            <Button size="sm" onClick={() => openMeal()} icon={<Plus className="h-3.5 w-3.5" />}>
              Log meal
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Calories"
          value={consumed.calories}
          suffix=" kcal"
          hint={over ? `${formatNumber(consumed.calories - targets.calories)} over target` : `${formatNumber(remaining)} remaining`}
          icon={<Flame className="h-5 w-5" />}
          tone={over ? 'amber' : 'volt'}
          trend={{
            value: `${caloriePercent}% of goal`,
            direction: over ? 'up' : caloriePercent >= 70 ? 'up' : 'flat',
            positive: !over && caloriePercent >= 70,
          }}
          index={0}
        />
        <StatTile
          label="Protein"
          value={round(consumed.protein)}
          suffix=" g"
          hint={`${targets.protein} g target`}
          icon={<Zap className="h-5 w-5" />}
          tone="mint"
          trend={{
            value: proteinGap > 0 ? `${Math.round(proteinGap)} g left` : 'Target hit',
            direction: proteinGap > 0 ? 'flat' : 'up',
            positive: proteinGap <= 0,
          }}
          index={1}
        />
        <StatTile
          label="Water"
          value={formatNumber(water)}
          suffix=" ml"
          hint={`${formatNumber(targets.waterMl)} ml target`}
          icon={<Droplets className="h-5 w-5" />}
          tone="sky"
          trend={{
            value: `${waterPercent}% hydrated`,
            direction: waterPercent >= 60 ? 'up' : 'flat',
            positive: waterPercent >= 60,
          }}
          index={2}
        />
        <StatTile
          label="Meals logged"
          value={todayMeals.length}
          suffix=" meals"
          hint={todayMeals.length ? `${Math.round(consumed.calories / todayMeals.length)} kcal avg.` : 'Nothing logged yet'}
          icon={<Utensils className="h-5 w-5" />}
          tone="rose"
          index={3}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassCard className="xl:col-span-2">
          <CardHeader
            title="Today's intake"
            description={`${todayMeals.length} meal${todayMeals.length === 1 ? '' : 's'} · ${DIET_LABELS[data.profile.dietaryPreference]} style`}
            icon={<Apple className="h-4 w-4" />}
            action={
              <Button size="sm" variant="secondary" onClick={() => openMeal()} icon={<Plus className="h-3.5 w-3.5" />}>
                Add food
              </Button>
            }
          />
          <div className="mt-5 grid items-center gap-6 sm:grid-cols-[auto_1fr]">
            <div className="flex justify-center">
              <ProgressRing
                value={caloriePercent}
                size={170}
                strokeWidth={11}
                tone={over ? 'amber' : 'volt'}
                trackOpacity={0.07}
              >
                <span className="font-display text-3xl font-bold leading-none text-white">
                  {formatNumber(over ? consumed.calories - targets.calories : remaining)}
                </span>
                <span className={cn('mt-1 text-[9px] font-bold uppercase tracking-[0.18em]', over ? 'text-amber-300' : 'text-slate-500')}>
                  {over ? 'kcal over' : 'kcal left'}
                </span>
                <span className="mt-1.5 text-[10px] text-slate-500">
                  {formatNumber(consumed.calories)} / {formatNumber(targets.calories)}
                </span>
              </ProgressRing>
            </div>
            <div className="space-y-4">
              <MacroBar label="Protein" value={consumed.protein} target={targets.protein} color="volt" />
              <MacroBar label="Carbs" value={consumed.carbs} target={targets.carbs} color="sky" />
              <MacroBar label="Fat" value={consumed.fat} target={targets.fat} color="amber" />

              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-300">
                    <Droplets className="h-3.5 w-3.5" /> Water
                  </span>
                  <span className="text-[11px] tabular-nums text-slate-500">
                    <span className="font-semibold text-white">{formatNumber(water)}</span> / {formatNumber(targets.waterMl)} ml
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-500"
                    style={{ width: `${waterPercent}%` }}
                  />
                </div>
                <div className="mt-2.5 flex items-center gap-1.5">
                  <button
                    onClick={() => logWater(-250)}
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 text-slate-500 transition hover:text-rose-300"
                    aria-label="Remove 250 ml water"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  {[250, 500, 750].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => logWater(amount)}
                      className="flex-1 rounded-md border border-white/10 py-1 text-[9px] font-bold text-slate-400 transition hover:border-sky-400/40 hover:text-sky-300"
                    >
                      +{amount} ml
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <CardHeader
            title="Coach notes"
            description="What to do next, based on today"
            icon={<Sparkles className="h-4 w-4" />}
            action={<StatusBadge tone="slate">Local engine</StatusBadge>}
          />
          <div className="mt-4 space-y-2.5">
            {notes.map((note) => (
              <div key={note.title} className={cn('rounded-xl border p-3', TONE_CLASSES[note.tone])}>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                  {note.tone === 'good' ? <Check className="h-3.5 w-3.5 text-mint-300" /> : <Info className="h-3.5 w-3.5 text-amber-300" />}
                  {note.title}
                </p>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{note.body}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassCard className="xl:col-span-2">
          <CardHeader
            title="Food diary"
            description="Today's meals grouped by eating occasion"
            icon={<Utensils className="h-4 w-4" />}
            action={
              <Button size="sm" variant="secondary" onClick={copyYesterday} icon={<Repeat2 className="h-3.5 w-3.5" />}>
                Repeat yesterday
              </Button>
            }
          />
          <div className="mt-4 space-y-3">
            {MEAL_TYPES.map((type) => {
              const meals = todayMeals.filter((meal) => meal.mealType === type.value);
              const total = meals.reduce((sum, meal) => sum + meal.calories, 0);
              return (
                <div key={type.value} className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.015]">
                  <div className="flex items-center justify-between border-b border-white/[0.05] bg-white/[0.02] px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">{type.label}</span>
                      <span className="rounded-full bg-white/[0.05] px-1.5 py-0.5 text-[9px] font-bold text-slate-500">
                        {total} kcal
                      </span>
                    </div>
                    <button
                      onClick={() => openMeal(type.value)}
                      className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-semibold text-slate-500 transition hover:bg-volt-400/10 hover:text-volt-300"
                    >
                      <Plus className="h-3 w-3" /> Add
                    </button>
                  </div>
                  {meals.length > 0 ? (
                    <div className="divide-y divide-white/[0.04]">
                      {meals.map((meal) => {
                        const food = meal.foodId ? FOODS.find((item) => item.id === meal.foodId) : undefined;
                        return (
                          <div key={meal.id} className="group flex items-center gap-2.5 px-3 py-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-base">
                              {food?.emoji ?? '🍽️'}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] font-semibold text-slate-200">{meal.name}</p>
                              <p className="text-[9px] text-slate-600">
                                {meal.quantity > 1 ? `${meal.quantity} × ` : ''}{meal.serving} · P {Math.round(meal.protein)} / C {Math.round(meal.carbs)} / F {Math.round(meal.fat)}
                              </p>
                            </div>
                            <span className="shrink-0 text-[11px] font-bold text-white">{meal.calories}</span>
                            <button
                              onClick={() => {
                                removeMeal(meal.id);
                                toast.info(`${meal.name} removed.`);
                              }}
                              aria-label={`Remove ${meal.name}`}
                              className="shrink-0 rounded-md p-1.5 text-slate-700 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-300 group-hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <button
                      onClick={() => openMeal(type.value)}
                      className="flex w-full items-center justify-center gap-1.5 px-3 py-3 text-[10px] text-slate-600 transition hover:bg-white/[0.025] hover:text-volt-300"
                    >
                      <Plus className="h-3 w-3" /> Nothing logged — add {type.label.toLowerCase()}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard>
          <CardHeader
            title={plan.name}
            description={plan.description}
            icon={<Sparkles className="h-4 w-4" />}
            action={<StatusBadge tone="mint">Meal plan</StatusBadge>}
          />
          <div className="mt-4 space-y-1.5">
            {planMeals.map((item, index) => (
              <div key={`${item.foodId}-${index}`} className="flex items-start gap-2.5 rounded-xl border border-white/[0.05] bg-white/[0.02] p-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-base">
                  {item.food.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold text-slate-200">{item.food.name}</p>
                  <p className="text-[9px] capitalize text-slate-600">
                    {MEAL_TYPES.find((type) => type.value === item.type)?.label} · {item.food.calories} kcal
                  </p>
                  <p className="mt-1 text-[9px] leading-relaxed text-slate-500">{item.reason}</p>
                </div>
                <button
                  onClick={() => addPlanFood(item.type, item.foodId)}
                  aria-label={`Add ${item.food.name}`}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/10 text-slate-500 transition hover:border-volt-400/40 hover:bg-volt-400/10 hover:text-volt-300"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
          <Button fullWidth size="sm" className="mt-3" variant="outline" onClick={addFullPlan} icon={<Utensils className="h-3.5 w-3.5" />}>
            Add full plan to today
          </Button>
          <p className="mt-2 text-center text-[9px] text-slate-600">
            Demo meal templates · adjust portions to your targets
          </p>
        </GlassCard>
      </div>

      <GlassCard>
        <CardHeader
          title="Weekly nutrition"
          description={`${daysTracked} day${daysTracked === 1 ? '' : 's'} tracked · average ${formatNumber(weekAverage)} kcal`}
          icon={<TrendingUp className="h-4 w-4" />}
          action={
            <SegmentedControl<ChartMetric>
              ariaLabel="Nutrition chart metric"
              value={metric}
              onChange={setMetric}
              size="sm"
              options={[
                { value: 'calories', label: 'Calories' },
                { value: 'protein', label: 'Protein' },
              ]}
            />
          }
        />
        <div className="mt-4 flex items-center gap-4 text-[10px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-volt-400" /> Logged {metric}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-px w-4 border-t border-dashed border-mint-400" /> Daily target {formatNumber(metricTarget)} {metricUnit}
          </span>
        </div>
        <div className="mt-3 h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -16 }} barCategoryGap="30%">
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.055)" strokeDasharray="3 5" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.035)', radius: 6 }}
                content={<ChartTooltip unit={metricUnit} labelPrefix={metric === 'calories' ? 'Intake' : 'Protein'} />}
              />
              <ReferenceLine y={metricTarget} stroke="#3ff0b3" strokeDasharray="5 5" strokeOpacity={0.7} />
              <Bar dataKey={metric} name={metric === 'calories' ? 'Calories' : 'Protein'} radius={[5, 5, 2, 2]}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.date}
                    fill={entry.isToday ? '#b6ff3b' : entry[metric] > 0 ? 'rgba(63,240,179,0.55)' : 'rgba(255,255,255,0.06)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-3 sm:grid-cols-4">
          {[
            { label: '7-day average', value: `${formatNumber(weekAverage)} kcal` },
            { label: 'Target', value: `${formatNumber(targets.calories)} kcal` },
            { label: 'Protein target', value: `${targets.protein} g` },
            { label: 'Hydration target', value: `${formatNumber(targets.waterMl)} ml` },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-[9px] uppercase tracking-[0.12em] text-slate-600">{item.label}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-200">{item.value}</p>
            </div>
          ))}
        </div>
      </GlassCard>

      <div className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.015] px-3.5 py-3 text-[10px] leading-relaxed text-slate-600">
        <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Nutrition entries are saved locally for this demo. Targets are estimates, not medical advice. For clinical guidance, consult a registered dietitian.
      </div>

      <MealLogModal open={mealOpen} onClose={() => setMealOpen(false)} defaultMealType={mealModalType} />
    </div>
  );
}
