import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  Database,
  Download,
  LogOut,
  Pencil,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  Volume2,
} from 'lucide-react';
import { useFitnessAuth } from '@/context/FitnessAuthContext';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { PageHeader } from '@/components/fitness/PageHeader';
import { GlassCard, CardHeader } from '@/components/fitness/Card';
import { Button } from '@/components/fitness/Button';
import { Input } from '@/components/fitness/Field';
import { Toggle } from '@/components/fitness/Toggle';
import { SegmentedControl } from '@/components/fitness/SegmentedControl';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { Avatar } from '@/components/fitness/Avatar';
import { Modal, ConfirmDialog } from '@/components/fitness/Modal';
import { aiAnalysisService } from '@/services/aiAnalysisService';
import type { UserSettings } from '@/types/fitness';
import { cn, formatLongDate, todayISO } from '@/utils/fitness';

const COACH_TONES: Array<{ value: UserSettings['coachTone']; label: string; description: string }> = [
  {
    value: 'supportive',
    label: 'Supportive',
    description: 'Warm encouragement with a focus on consistency and small wins.',
  },
  {
    value: 'direct',
    label: 'Direct',
    description: 'Short, no-fluff instructions and straightforward accountability.',
  },
  {
    value: 'analytical',
    label: 'Analytical',
    description: 'Number-led reasoning based on your trends, targets and adherence.',
  },
];

function SettingRow({
  icon,
  label,
  description,
  control,
  disabled = false,
}: {
  icon?: ReactNode;
  label: string;
  description: string;
  control: ReactNode;
  disabled?: boolean;
}) {
  return (
    <div className={cn('flex items-center justify-between gap-4 py-3.5', disabled && 'opacity-50')}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-slate-400">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white">{label}</p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{description}</p>
        </div>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

export default function FitnessSettingsPage() {
  const { user, isDemo, logout, updateAccount } = useFitnessAuth();
  const { data, updateProfile, updateSettings, resetData } = useFitnessData();
  const toast = useFitnessToast();
  const navigate = useNavigate();

  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftEmail, setDraftEmail] = useState('');
  const [accountError, setAccountError] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  if (!data || !user) return null;

  const analyzerReady = aiAnalysisService.isConfigured();
  const dataSizeKb = Math.max(1, Math.round(new Blob([JSON.stringify(data)]).size / 1024));

  const update = (patch: Partial<UserSettings>, message?: string) => {
    updateSettings(patch);
    if (message) toast.success(message);
  };

  const openEdit = () => {
    setDraftName(user.name);
    setDraftEmail(user.email);
    setAccountError('');
    setEditOpen(true);
  };

  const saveAccount = () => {
    const name = draftName.trim();
    const email = draftEmail.trim().toLowerCase();
    if (name.length < 2) {
      setAccountError('Enter your name using at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAccountError('Enter a valid email address.');
      return;
    }

    const patch: { name?: string; email?: string } = {};
    if (name !== user.name) patch.name = name;
    if (!isDemo && email !== user.email) patch.email = email;
    if (Object.keys(patch).length > 0) updateAccount(patch);
    if (name !== data.profile.fullName) updateProfile({ fullName: name });
    setEditOpen(false);
    toast.success('Account details updated.');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fitsync-data-${todayISO()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success('Your FitSync data was exported as JSON.');
  };

  const handleReset = () => {
    resetData();
    setResetOpen(false);
    toast.success(isDemo ? 'Demo workspace restored.' : 'Your data was reset to defaults.');
  };

  const handleLogout = () => {
    setLogoutOpen(false);
    logout();
    toast.info('Signed out.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Make FitSync yours"
        title="Settings"
        description="Tune your units, reminders, coaching style and local account. Changes save automatically."
        actions={
          <>
            <StatusBadge tone="mint" dot>
              Saved locally
            </StatusBadge>
            <Link to="/profile">
              <Button variant="secondary" size="sm" icon={<UserRound className="h-3.5 w-3.5" />}>
                Edit profile
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <GlassCard>
            <CardHeader
              title="Preferences"
              description="Units and visual density"
              icon={<SlidersHorizontal className="h-4 w-4" />}
            />
            <div className="mt-2 divide-y divide-white/[0.05]">
              <SettingRow
                label="Measurement units"
                description="Used for body weight, height and exercise loads."
                control={
                  <SegmentedControl
                    ariaLabel="Measurement units"
                    size="sm"
                    value={data.settings.units}
                    onChange={(units) => update({ units }, `Units switched to ${units}.`)}
                    options={[
                      { value: 'metric', label: 'Metric' },
                      { value: 'imperial', label: 'Imperial' },
                    ]}
                  />
                }
              />
              <SettingRow
                label="Compact mode"
                description="Tighter spacing for smaller screens and denser dashboards."
                control={
                  <Toggle
                    label="Compact mode"
                    checked={data.settings.compactMode}
                    onChange={(compactMode) => update({ compactMode }, compactMode ? 'Compact mode on.' : 'Compact mode off.')}
                  />
                }
              />
              <SettingRow
                icon={<Volume2 className="h-4 w-4" />}
                label="Interface sounds"
                description="Play subtle feedback sounds for logs and completed actions."
                control={
                  <Toggle
                    label="Interface sounds"
                    checked={data.settings.sound}
                    onChange={(sound) => update({ sound })}
                  />
                }
              />
            </div>
          </GlassCard>

          <GlassCard>
            <CardHeader
              title="Notifications"
              description="Preferences are stored locally in this demo"
              icon={<Bell className="h-4 w-4" />}
            />
            <div className="mt-2 divide-y divide-white/[0.05]">
              <SettingRow
                label="Workout reminders"
                description="A nudge on days when a session is planned."
                control={
                  <Toggle
                    label="Workout reminders"
                    checked={data.settings.workoutReminders}
                    onChange={(workoutReminders) => update({ workoutReminders })}
                  />
                }
              />
              <SettingRow
                label="Reminder time"
                description="Preferred time for workout nudges."
                disabled={!data.settings.workoutReminders}
                control={
                  <Input
                    type="time"
                    aria-label="Reminder time"
                    value={data.settings.reminderTime}
                    disabled={!data.settings.workoutReminders}
                    onChange={(event) => update({ reminderTime: event.target.value })}
                    className="h-9 w-[118px] px-2.5 text-xs [color-scheme:dark]"
                  />
                }
              />
              <SettingRow
                label="Meal reminders"
                description="Gentle reminders to log meals and hit protein."
                control={
                  <Toggle
                    label="Meal reminders"
                    checked={data.settings.mealReminders}
                    onChange={(mealReminders) => update({ mealReminders })}
                  />
                }
              />
              <SettingRow
                label="Weekly progress report"
                description="A weekly summary of training, nutrition and weight."
                control={
                  <Toggle
                    label="Weekly progress report"
                    checked={data.settings.weeklyReport}
                    onChange={(weeklyReport) => update({ weeklyReport })}
                  />
                }
              />
            </div>
            <p className="mt-2 rounded-lg border border-amber-400/15 bg-amber-400/[0.04] px-3 py-2 text-[10px] leading-relaxed text-amber-200/80">
              Browser notification delivery is not enabled in this local demo. Your preferences are saved and ready for a
              backend scheduler.
            </p>
          </GlassCard>

          <GlassCard>
            <CardHeader
              title="Coach personality"
              description="How your rule-based coach speaks to you"
              icon={<Sparkles className="h-4 w-4" />}
            />
            <div className="mt-4 grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Coach personality">
              {COACH_TONES.map((tone) => {
                const active = data.settings.coachTone === tone.value;
                return (
                  <button
                    key={tone.value}
                    role="radio"
                    aria-checked={active}
                    onClick={() => update({ coachTone: tone.value }, `Coach style set to ${tone.label.toLowerCase()}.`)}
                    className={cn(
                      'relative rounded-xl border p-3.5 text-left transition',
                      active
                        ? 'border-volt-400/40 bg-volt-400/[0.07] shadow-glow-sm'
                        : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className={cn('text-xs font-semibold', active ? 'text-volt-300' : 'text-white')}>{tone.label}</p>
                      <span
                        className={cn(
                          'flex h-4 w-4 items-center justify-center rounded-full border',
                          active ? 'border-volt-400 bg-volt-400 text-ink-950' : 'border-white/15 text-transparent',
                        )}
                      >
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    </div>
                    <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">{tone.description}</p>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[10px] text-slate-600">
              Tone changes how insights are phrased — never the underlying training or nutrition logic.
            </p>
          </GlassCard>
        </div>

        <div className="space-y-4">
          <GlassCard>
            <CardHeader
              title="Account"
              description="Local demo identity"
              icon={<UserRound className="h-4 w-4" />}
              action={
                <Button variant="ghost" size="sm" onClick={openEdit} icon={<Pencil className="h-3.5 w-3.5" />}>
                  Edit
                </Button>
              }
            />
            <div className="mt-4 flex items-center gap-3">
              <Avatar name={user.name} size="lg" online />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {isDemo ? <StatusBadge tone="volt">Demo account</StatusBadge> : <StatusBadge tone="mint">Local account</StatusBadge>}
                </div>
              </div>
            </div>
            <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-3 text-[10px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Member since</span>
                <span className="font-medium text-slate-300">{formatLongDate(user.createdAt.slice(0, 10))}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Account type</span>
                <span className="font-medium text-slate-300">Browser-local</span>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              className="mt-4"
              onClick={() => setLogoutOpen(true)}
              icon={<LogOut className="h-3.5 w-3.5" />}
            >
              Sign out
            </Button>
          </GlassCard>

          <GlassCard>
            <CardHeader
              title="Data & privacy"
              description="Everything lives in this browser"
              icon={<Database className="h-4 w-4" />}
            />
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { value: data.workoutLogs.length, label: 'Workouts' },
                { value: data.meals.length, label: 'Meals' },
                { value: data.weightEntries.length, label: 'Weigh-ins' },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-white/[0.06] bg-white/[0.02] py-2">
                  <p className="text-sm font-bold text-white">{item.value}</p>
                  <p className="text-[9px] text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
              <span className="text-[10px] text-slate-500">Local data size</span>
              <span className="text-[10px] font-semibold text-slate-300">{dataSizeKb} KB</span>
            </div>
            <div className="mt-3 space-y-2">
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={handleExport}
                icon={<Download className="h-3.5 w-3.5" />}
              >
                Export my data
              </Button>
              <Button
                variant="danger"
                size="sm"
                fullWidth
                onClick={() => setResetOpen(true)}
                icon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Reset workspace
              </Button>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-mint-400/[0.04] p-2.5">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mint-400" />
              <p className="text-[9px] leading-relaxed text-slate-500">
                No fitness data is transmitted. Passwords and account records are stored in plain local storage for this
                demo only — do not reuse a sensitive password.
              </p>
            </div>
          </GlassCard>

          <GlassCard>
            <CardHeader title="Workspace" description="Environment details" icon={<ShieldCheck className="h-4 w-4" />} />
            <dl className="mt-3 space-y-2 text-[10px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Version</dt>
                <dd className="font-medium text-slate-300">FitSync 1.0</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Storage</dt>
                <dd className="font-medium text-slate-300">{dataSizeKb} KB local</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Form analyzer</dt>
                <dd className={cn('font-medium', analyzerReady ? 'text-mint-300' : 'text-amber-300')}>
                  {analyzerReady ? 'Backend configured' : 'Sample mode'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Coach engine</dt>
                <dd className="font-medium text-slate-300">Local rules</dd>
              </div>
            </dl>
          </GlassCard>
        </div>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit account"
        description="Update the identity attached to this local FitSync workspace."
        size="sm"
        icon={<UserRound className="h-4 w-4" />}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={saveAccount}>
              Save changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Full name"
            value={draftName}
            autoFocus
            maxLength={60}
            onChange={(event) => setDraftName(event.target.value)}
            hint="Also updates the name shown on your fitness profile."
          />
          <Input
            label="Email"
            type="email"
            value={draftEmail}
            disabled={isDemo}
            onChange={(event) => setDraftEmail(event.target.value)}
            hint={isDemo ? 'The demo email is fixed so the demo workspace stays available.' : undefined}
          />
          {accountError && (
            <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 text-[11px] text-rose-300">
              {accountError}
            </p>
          )}
          {!isDemo && (
            <p className="text-[10px] leading-relaxed text-slate-500">
              Changing your email affects this browser only. No verification email is sent.
            </p>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        title="Reset your workspace?"
        description={
          isDemo
            ? 'Demo meals, workouts, weigh-ins, chat and settings will be restored to their original state.'
            : 'Your profile, plan, meals, workouts, weigh-ins, chat and settings will return to fresh defaults.'
        }
        confirmLabel="Reset everything"
        danger
        icon={<RotateCcw className="h-4 w-4" />}
      />

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
        title="Sign out of FitSync?"
        description="Your locally saved data stays in this browser. Sign back in anytime to pick up where you left off."
        confirmLabel="Sign out"
        icon={<LogOut className="h-4 w-4" />}
      />
    </div>
  );
}
