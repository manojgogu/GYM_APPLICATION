import { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  CalendarDays,
  Check,
  Dumbbell,
  Flame,
  Plus,
  Scale,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { PageHeader } from '@/components/fitness/PageHeader';
import { GlassCard, CardHeader } from '@/components/fitness/Card';
import { Button } from '@/components/fitness/Button';
import { StatTile } from '@/components/fitness/StatTile';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { ProgressRing } from '@/components/fitness/ProgressRing';
import { SegmentedControl } from '@/components/fitness/SegmentedControl';
import { ChartTooltip } from '@/components/fitness/ChartTooltip';
import { Modal } from '@/components/fitness/Modal';
import { Input, Select } from '@/components/fitness/Field';
import { EmptyState } from '@/components/fitness/EmptyState';
import { EXERCISES } from '@/services/exerciseLibrary';
import type { PersonalRecord } from '@/types/fitness';
import {
  addDays,
  bmiFor,
  bmiLabel,
  cn,
  formatLongDate,
  formatNumber,
  formatShortDate,
  formatWeight,
  round,
  startOfWeek,
  streakFromDates,
  todayISO,
  uid,
} from '@/utils/fitness';

type WeightRange = '30' | '90' | '365';

export default function ProgressPage() {
  const { data } = useFitnessData();
  const [weightOpen, setWeightOpen] = useState(false);
  const [prOpen, setPrOpen] = useState(false);
  const [range, setRange] = useState<WeightRange>('90');

  if (!data) return null;

  const today = todayISO();
  const metric = data.settings.units !== 'imperial';
  const sortedWeights = [...data.weightEntries].sort((a, b) => a.date.localeCompare(b.date));
  const firstWeight = sortedWeights[0]?.weightKg ?? data.profile.weightKg;
  const latestWeight = sortedWeights[sortedWeights.length - 1]?.weightKg ?? data.profile.weightKg;
  const weightChange = round(latestWeight - firstWeight, 1);
  const target = data.profile.targetWeightKg;
  const totalDelta = Math.abs(firstWeight - target);
  const remainingDelta = Math.abs(latestWeight - target);
  const goalProgress =
    totalDelta === 0 ? 100 : Math.max(0, Math.min(100, Math.round(((totalDelta - remainingDelta) / totalDelta) * 100)));
  const streak = streakFromDates(data.workoutLogs.map((log) => log.date));
  const bmi = bmiFor(data.profile);

  const chartWeights = sortedWeights.filter((entry) => entry.date >= addDays(today, -Number(range)));
  const chartData = chartWeights.map((entry) => ({
    date: formatShortDate(entry.date),
    weight: entry.weightKg,
  }));
  const domainValues = [...chartWeights.map((entry) => entry.weightKg), target];
  const yDomain: [number, number] = [
    Math.floor(Math.min(...domainValues) - 1),
    Math.ceil(Math.max(...domainValues) + 1),
  ];

  const heatmapStart = addDays(startOfWeek(today), -77);
  const heatmapDays = Array.from({ length: 84 }, (_, index) => {
    const date = addDays(heatmapStart, index);
    const logs = data.workoutLogs.filter((log) => log.date === date);
    const burned = logs.reduce((sum, log) => sum + log.caloriesBurned, 0);
    const future = date > today;
    const level = future ? -1 : logs.length === 0 ? 0 : burned < 250 ? 1 : burned < 500 ? 2 : burned < 800 ? 3 : 4;
    return { date, sessions: logs.length, burned, future, level };
  });
  const heatmapWeeks = Array.from({ length: 12 }, (_, week) => heatmapDays.slice(week * 7, week * 7 + 7));
  const activeDays = heatmapDays.filter((day) => day.level > 0).length;
  const heatmapSessions = heatmapDays.reduce((sum, day) => sum + day.sessions, 0);

  const historyWeights = [...sortedWeights]
    .reverse()
    .slice(0, 6)
    .map((entry) => {
      const index = sortedWeights.findIndex((item) => item.id === entry.id);
      const previous = sortedWeights[index - 1];
      return {
        ...entry,
        change: previous ? round(entry.weightKg - previous.weightKg, 1) : null,
      };
    });
  const recentLogs = [...data.workoutLogs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const prs = [...data.personalRecords].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Measure what matters"
        title="Progress tracking"
        description="Weight trend, personal records and training consistency — read the direction, not the daily noise."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setPrOpen(true)} icon={<Trophy className="h-3.5 w-3.5" />}>
              Add PR
            </Button>
            <Button size="sm" onClick={() => setWeightOpen(true)} icon={<Scale className="h-3.5 w-3.5" />}>
              Log weight
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Current weight"
          value={metric ? latestWeight : round(latestWeight * 2.20462, 1)}
          suffix={metric ? ' kg' : ' lb'}
          decimals={1}
          hint={`Target ${formatWeight(target, metric)}`}
          icon={<Scale className="h-5 w-5" />}
          tone="amber"
          trend={{
            value: `${weightChange > 0 ? '+' : ''}${weightChange} kg overall`,
            direction: weightChange < 0 ? 'down' : weightChange > 0 ? 'up' : 'flat',
            positive: data.profile.goals[0] === 'lose_weight' ? weightChange <= 0 : weightChange >= 0,
          }}
          index={0}
        />
        <StatTile
          label="Workouts logged"
          value={data.workoutLogs.length}
          suffix=" sessions"
          hint={`${formatNumber(data.workoutLogs.reduce((sum, log) => sum + log.caloriesBurned, 0))} kcal burned`}
          icon={<Dumbbell className="h-5 w-5" />}
          tone="mint"
          index={1}
        />
        <StatTile
          label="Training streak"
          value={streak}
          suffix=" days"
          hint="Consecutive days with a session"
          icon={<Flame className="h-5 w-5" />}
          tone="rose"
          index={2}
        />
        <StatTile
          label="Personal records"
          value={data.personalRecords.length}
          suffix=" PRs"
          hint={prs[0]?.exercise ?? 'Add your first record'}
          icon={<Trophy className="h-5 w-5" />}
          tone="volt"
          index={3}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassCard className="xl:col-span-2">
          <CardHeader
            title="Weight trend"
            description={metric ? 'All weights in kilograms' : 'Displayed in pounds'}
            icon={<TrendingUp className="h-4 w-4" />}
            action={
              <SegmentedControl<WeightRange>
                ariaLabel="Weight chart range"
                value={range}
                onChange={setRange}
                size="sm"
                options={[
                  { value: '30', label: '1M' },
                  { value: '90', label: '3M' },
                  { value: '365', label: '1Y' },
                ]}
              />
            }
          />
          <div className="mt-3 flex items-center gap-4 text-[10px] text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-mint-400" /> Logged weight</span>
            <span className="flex items-center gap-1.5"><span className="h-px w-4 border-t border-dashed border-amber-400" /> Target {formatWeight(target, metric)}</span>
          </div>
          {chartData.length > 0 ? (
            <div className="mt-3 h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                  <defs>
                    <linearGradient id="progressWeight" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3ff0b3" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#3ff0b3" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.055)" strokeDasharray="3 5" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    minTickGap={24}
                    tick={{ fill: '#64748b', fontSize: 10 }}
                  />
                  <YAxis
                    domain={yDomain}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#475569', fontSize: 9 }}
                    width={42}
                    tickFormatter={(value: number) => `${value}`}
                  />
                  <Tooltip content={<ChartTooltip unit="kg" labelPrefix="Weigh-in" />} />
                  <ReferenceLine y={target} stroke="#fbbf24" strokeDasharray="5 5" strokeOpacity={0.7} />
                  <Area
                    type="monotone"
                    dataKey="weight"
                    name="Weight"
                    stroke="#3ff0b3"
                    strokeWidth={2.5}
                    fill="url(#progressWeight)"
                    dot={{ r: 2.5, fill: '#3ff0b3', strokeWidth: 0 }}
                    activeDot={{ r: 4, fill: '#b6ff3b', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              compact
              className="mt-4"
              icon={<Scale className="h-5 w-5" />}
              title="No weigh-ins in this range"
              description="Log your weight consistently to separate a real trend from daily fluctuation."
              action={
                <Button size="sm" variant="outline" onClick={() => setWeightOpen(true)} icon={<Plus className="h-3.5 w-3.5" />}>
                  Log weight
                </Button>
              }
            />
          )}
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-3 sm:grid-cols-4">
            {[
              { label: 'Starting', value: formatWeight(firstWeight, metric) },
              { label: 'Current', value: formatWeight(latestWeight, metric) },
              { label: 'Target', value: formatWeight(target, metric) },
              { label: 'Total change', value: `${weightChange > 0 ? '+' : ''}${weightChange} kg` },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[9px] uppercase tracking-[0.12em] text-slate-600">{item.label}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-200">{item.value}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <CardHeader title="Goal progress" description="Distance travelled toward target" icon={<Target className="h-4 w-4" />} />
          <div className="mt-4 flex flex-col items-center">
            <ProgressRing
              value={goalProgress}
              size={160}
              strokeWidth={10}
              tone={goalProgress >= 60 ? 'mint' : 'volt'}
              trackOpacity={0.07}
            >
              <span className="font-display text-3xl font-bold leading-none text-white">{goalProgress}%</span>
              <span className="mt-1 text-[9px] uppercase tracking-[0.16em] text-slate-600">complete</span>
              <span className="mt-1 text-[10px] text-slate-500">{round(remainingDelta, 1)} kg to target</span>
            </ProgressRing>
            <div className="mt-4 grid w-full grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
                <p className="text-[9px] uppercase tracking-[0.12em] text-slate-600">BMI</p>
                <p className="mt-1 text-lg font-bold text-white">{bmi}</p>
                <p className={cn('text-[9px]', bmiLabel(bmi) === 'Healthy' ? 'text-mint-300' : 'text-amber-300')}>{bmiLabel(bmi)}</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
                <p className="text-[9px] uppercase tracking-[0.12em] text-slate-600">Direction</p>
                <p className="mt-1 flex items-center justify-center gap-1 text-sm font-bold text-white">
                  {weightChange < 0 ? <TrendingDown className="h-4 w-4 text-mint-300" /> : <TrendingUp className="h-4 w-4 text-amber-300" />}
                  {Math.abs(weightChange)} kg
                </p>
                <p className="text-[9px] text-slate-500">since first log</p>
              </div>
            </div>
            <p className="mt-3 text-center text-[10px] leading-relaxed text-slate-500">
              {weightChange === 0
                ? 'Trend is flat. If that does not match your goal, adjust one variable for 2–3 weeks.'
                : weightChange < 0
                  ? 'Downward trend. Keep protein high and training quality stable to protect lean mass.'
                  : 'Upward trend. Useful for a gaining phase; otherwise review portions and daily steps.'}
            </p>
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassCard className="xl:col-span-2">
          <CardHeader
            title="Training consistency"
            description="Every completed session over the last 12 weeks"
            icon={<CalendarDays className="h-4 w-4" />}
            action={<StatusBadge tone="mint">{activeDays} active days</StatusBadge>}
          />
          <div className="mt-4 overflow-x-auto pb-1">
            <div className="flex min-w-[430px] gap-1">
              <div className="mr-1 grid grid-rows-7 gap-1">
                {['M', '', 'W', '', 'F', '', 'S'].map((day, index) => (
                  <span key={index} className="flex h-3.5 items-center text-[7px] font-semibold text-slate-600">
                    {day}
                  </span>
                ))}
              </div>
              {heatmapWeeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {week.map((day) => (
                    <div
                      key={day.date}
                      title={`${formatLongDate(day.date)} · ${day.sessions} session${day.sessions === 1 ? '' : 's'}${day.burned ? ` · ${day.burned} kcal` : ''}`}
                      className={cn(
                        'h-3.5 w-3.5 rounded-[3px] transition-colors',
                        day.future
                          ? 'bg-white/[0.012]'
                          : day.level === 0
                            ? 'bg-white/[0.045]'
                            : day.level === 1
                              ? 'bg-volt-400/20'
                              : day.level === 2
                                ? 'bg-volt-400/40'
                                : day.level === 3
                                  ? 'bg-volt-400/65'
                                  : 'bg-volt-400',
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
            <div className="flex items-center gap-3 text-[10px] text-slate-500">
              <span>{heatmapSessions} sessions in 12 weeks</span>
              <span className="text-slate-700">·</span>
              <span>{Math.round((activeDays / 84) * 100)}% of days active</span>
            </div>
            <div className="flex items-center gap-1 text-[8px] text-slate-600">
              Less
              {['bg-white/[0.045]', 'bg-volt-400/20', 'bg-volt-400/40', 'bg-volt-400/65', 'bg-volt-400'].map((tone) => (
                <span key={tone} className={cn('h-2.5 w-2.5 rounded-[2px]', tone)} />
              ))}
              More
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <CardHeader
            title="Personal records"
            description="Your best logged lifts"
            icon={<Trophy className="h-4 w-4" />}
            action={
              <button onClick={() => setPrOpen(true)} className="text-[10px] font-semibold text-volt-400 hover:text-volt-300">
                Add PR
              </button>
            }
          />
          <div className="mt-3 space-y-1.5">
            {prs.length > 0 ? (
              prs.slice(0, 5).map((record, index) => (
                <div key={record.id} className="flex items-center gap-2.5 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2">
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                      index === 0
                        ? 'border-amber-400/25 bg-amber-400/10 text-amber-300'
                        : 'border-white/[0.07] bg-white/[0.03] text-slate-500',
                    )}
                  >
                    <Award className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-slate-200">{record.exercise}</p>
                    <p className="text-[9px] text-slate-600">
                      {formatShortDate(record.date)}{record.reps ? ` · ${record.reps} reps` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 text-right">
                    <span className="block text-sm font-bold text-white">{record.value}</span>
                    <span className="block text-[8px] uppercase tracking-wide text-slate-600">{record.unit}</span>
                  </span>
                </div>
              ))
            ) : (
              <p className="rounded-lg border border-dashed border-white/10 px-3 py-6 text-center text-[10px] text-slate-500">
                No PRs logged yet. Record your best lift, rep count or hold.
              </p>
            )}
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <CardHeader title="Recent weigh-ins" description="Latest entries and change from previous" icon={<Scale className="h-4 w-4" />} />
          <div className="mt-3 space-y-1">
            {historyWeights.length > 0 ? (
              historyWeights.map((entry) => (
                <div key={entry.id} className="flex items-center gap-3 rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-ink-900 text-slate-500">
                    <Scale className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-slate-200">{formatWeight(entry.weightKg, metric)}</p>
                    <p className="text-[9px] text-slate-600">
                      {formatLongDate(entry.date)}{entry.bodyFat ? ` · ${entry.bodyFat}% body fat` : ''}
                    </p>
                  </div>
                  {entry.change !== null && (
                    <span
                      className={cn(
                        'flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[9px] font-bold',
                        entry.change < 0
                          ? 'border-mint-400/20 bg-mint-400/[0.07] text-mint-300'
                          : entry.change > 0
                            ? 'border-amber-400/20 bg-amber-400/[0.07] text-amber-300'
                            : 'border-white/10 text-slate-500',
                      )}
                    >
                      {entry.change < 0 ? <TrendingDown className="h-2.5 w-2.5" /> : <TrendingUp className="h-2.5 w-2.5" />}
                      {entry.change > 0 ? '+' : ''}{entry.change} kg
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p className="rounded-lg border border-dashed border-white/10 px-3 py-6 text-center text-[10px] text-slate-500">
                No weigh-ins logged.
              </p>
            )}
          </div>
        </GlassCard>

        <GlassCard>
          <CardHeader title="Workout history" description="Recently completed sessions" icon={<Activity className="h-4 w-4" />} />
          <div className="mt-3 space-y-1">
            {recentLogs.length > 0 ? (
              recentLogs.map((log) => (
                <div key={log.id} className="flex items-center gap-3 rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-mint-400/20 bg-mint-400/[0.07] text-mint-300">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-slate-200">{log.title}</p>
                    <p className="text-[9px] text-slate-600">
                      {formatLongDate(log.date)} · {log.durationMin} min
                    </p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-amber-300">
                    <Flame className="h-3 w-3" /> {log.caloriesBurned}
                  </span>
                </div>
              ))
            ) : (
              <p className="rounded-lg border border-dashed border-white/10 px-3 py-6 text-center text-[10px] text-slate-500">
                Complete a scheduled workout to build your history.
              </p>
            )}
          </div>
        </GlassCard>
      </div>

      <LogWeightModal open={weightOpen} onClose={() => setWeightOpen(false)} />
      <AddPrModal open={prOpen} onClose={() => setPrOpen(false)} />
    </div>
  );
}

function LogWeightModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, addWeight } = useFitnessData();
  const toast = useFitnessToast();
  const [date, setDate] = useState(todayISO());
  const [weight, setWeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');

  useEffect(() => {
    if (!open || !data) return;
    const sorted = [...data.weightEntries].sort((a, b) => a.date.localeCompare(b.date));
    const latest = sorted[sorted.length - 1];
    setDate(todayISO());
    setWeight(String(latest?.weightKg ?? data.profile.weightKg));
    setBodyFat(latest?.bodyFat ? String(latest.bodyFat) : '');
  }, [open, data]);

  if (!data) return null;

  const save = () => {
    const value = Number(weight);
    const fat = bodyFat.trim() ? Number(bodyFat) : undefined;
    if (!value || value < 35 || value > 250) {
      toast.error('Enter a weight between 35 and 250 kg.');
      return;
    }
    if (fat !== undefined && (Number.isNaN(fat) || fat < 3 || fat > 70)) {
      toast.error('Body fat must be between 3% and 70%, or left blank.');
      return;
    }
    addWeight({
      id: uid('weight'),
      date,
      weightKg: round(value, 1),
      bodyFat: fat !== undefined ? round(fat, 1) : undefined,
    });
    toast.success('Weight logged. Profile and targets updated.');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log a weigh-in"
      description="Morning, after the bathroom, before food or drink gives the most consistent reading."
      size="sm"
      icon={<Scale className="h-4 w-4" />}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={save} icon={<Check className="h-3.5 w-3.5" />}>
            Save weigh-in
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input label="Date" type="date" value={date} max={todayISO()} onChange={(event) => setDate(event.target.value)} />
        <Input
          label="Weight (kg)"
          type="number"
          min={35}
          max={250}
          step={0.1}
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
          hint="Stored in kilograms for accurate trends."
        />
        <Input
          label="Body fat % (optional)"
          type="number"
          min={3}
          max={70}
          step={0.1}
          value={bodyFat}
          onChange={(event) => setBodyFat(event.target.value)}
          placeholder="e.g. 18.5"
        />
        <p className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[10px] leading-relaxed text-slate-500">
          Logging the same date again replaces that entry. Your profile weight and macro targets update from the latest entry.
        </p>
      </div>
    </Modal>
  );
}

function AddPrModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addPersonalRecord } = useFitnessData();
  const toast = useFitnessToast();
  const [exercise, setExercise] = useState('');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState<PersonalRecord['unit']>('kg');
  const [reps, setReps] = useState('');
  const [date, setDate] = useState(todayISO());

  useEffect(() => {
    if (!open) return;
    setExercise('');
    setValue('');
    setUnit('kg');
    setReps('');
    setDate(todayISO());
  }, [open]);

  const save = () => {
    const numericValue = Number(value);
    if (exercise.trim().length < 2) {
      toast.error('Enter the exercise name.');
      return;
    }
    if (!numericValue || numericValue <= 0) {
      toast.error('Enter a valid record value.');
      return;
    }
    addPersonalRecord({
      id: uid('pr'),
      exercise: exercise.trim(),
      value: round(numericValue, 1),
      unit,
      reps: reps.trim() ? Number(reps) : undefined,
      date,
    });
    toast.success(`${exercise.trim()} PR saved.`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a personal record"
      description="Log your best lift, rep set or hold. A newer entry replaces the same exercise."
      size="sm"
      icon={<Trophy className="h-4 w-4" />}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={save} icon={<Trophy className="h-3.5 w-3.5" />}>
            Save record
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <Input
            label="Exercise"
            value={exercise}
            list="pr-exercise-list"
            onChange={(event) => setExercise(event.target.value)}
            placeholder="Barbell Back Squat"
          />
          <datalist id="pr-exercise-list">
            {EXERCISES.slice(0, 20).map((item) => (
              <option key={item.id} value={item.name} />
            ))}
          </datalist>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Value"
            type="number"
            min={0}
            step={0.5}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="100"
          />
          <Select
            label="Unit"
            value={unit}
            onChange={(event) => setUnit(event.target.value as PersonalRecord['unit'])}
            options={[
              { value: 'kg', label: 'Kilograms' },
              { value: 'reps', label: 'Reps' },
              { value: 'sec', label: 'Seconds' },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Reps (optional)"
            type="number"
            min={1}
            value={reps}
            onChange={(event) => setReps(event.target.value)}
            placeholder="5"
          />
          <Input label="Date" type="date" value={date} max={todayISO()} onChange={(event) => setDate(event.target.value)} />
        </div>
      </div>
    </Modal>
  );
}
