import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Building2, Save, Settings2, UserRound } from 'lucide-react';
import { settingsApi, type AppSettingsPayload, type GymSettingsPayload, type ProfilePayload } from '@/services/api';
import { getErrorMessage } from '@/services/http';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import type { Settings } from '@/types';

const CURRENCIES = [
  { value: 'INR', label: 'INR (₹) — Indian Rupee' },
  { value: 'USD', label: 'USD ($) — US Dollar' },
  { value: 'EUR', label: 'EUR (€) — Euro' },
  { value: 'GBP', label: 'GBP (£) — British Pound' },
];

const DATE_FORMATS = [
  { value: 'dd MMM yyyy', label: 'dd MMM yyyy (e.g. 14 Sep 2026)' },
  { value: 'MMM dd, yyyy', label: 'MMM dd, yyyy (e.g. Sep 14, 2026)' },
  { value: 'dd/MM/yyyy', label: 'dd/MM/yyyy' },
  { value: 'MM/dd/yyyy', label: 'MM/dd/yyyy' },
];

type Tab = 'gym' | 'profile' | 'app';

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'gym', label: 'Gym Profile', icon: <Building2 className="h-4 w-4" /> },
  { key: 'profile', label: 'My Profile', icon: <UserRound className="h-4 w-4" /> },
  { key: 'app', label: 'App Settings', icon: <Settings2 className="h-4 w-4" /> },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [tab, setTab] = useState<Tab>('gym');
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  const [gym, setGym] = useState<GymSettingsPayload>({ name: '', phone: '', email: '', address: '', city: '', state: '', pinCode: '' });
  const [profile, setProfile] = useState<ProfilePayload>({ name: '', email: '', phone: '' });
  const [app, setApp] = useState<AppSettingsPayload>({ currency: 'INR', dateFormat: 'dd MMM yyyy', expiringSoonNotification: true, expiredNotification: true, paymentNotification: false });

  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await settingsApi.get();
      setSettings(result);
      setGym({ name: result.gym.name, phone: result.gym.phone ?? '', email: result.gym.email ?? '', address: result.gym.address ?? '', city: result.gym.city ?? '', state: result.gym.state ?? '', pinCode: result.gym.pinCode ?? '' });
      setProfile({ name: result.profile.name, email: result.profile.email, phone: result.profile.phone ?? '' });
      setApp(result.app);
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to load settings. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [toastError]);

  useEffect(() => {
    load();
  }, [load]);

  const saveGym = async (event: FormEvent) => {
    event.preventDefault();
    if (!gym.name.trim()) {
      toastError('Gym name is required');
      return;
    }
    setSaving(true);
    try {
      await settingsApi.updateGym({ ...gym, name: gym.name.trim() });
      success('Gym profile updated');
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to save gym profile. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!profile.name.trim() || !profile.email.trim()) {
      toastError('Name and email are required');
      return;
    }
    setSaving(true);
    try {
      await settingsApi.updateProfile(profile);
      success('Profile updated');
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to save profile. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const saveApp = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await settingsApi.updateApp(app);
      success('App settings updated');
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to save app settings. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading settings..." />;
  if (!settings) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm text-slate-600">Unable to load settings.</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={load}>Try again</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === item.key ? 'bg-brand-700 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'gym' && (
        <form onSubmit={saveGym}>
          <Card
            title="Gym Profile"
            subtitle="Information shown on receipts, reports and the dashboard header"
            actions={<Button type="submit" size="sm" loading={saving} icon={<Save className="h-4 w-4" />}>Save Changes</Button>}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Gym name *" value={gym.name} onChange={(e) => setGym({ ...gym, name: e.target.value })} />
              <Input label="Phone" value={gym.phone} onChange={(e) => setGym({ ...gym, phone: e.target.value })} />
              <Input label="Email" type="email" value={gym.email} onChange={(e) => setGym({ ...gym, email: e.target.value })} className="sm:col-span-2" />
              <Input label="Address" value={gym.address} onChange={(e) => setGym({ ...gym, address: e.target.value })} className="sm:col-span-2" />
              <Input label="City" value={gym.city} onChange={(e) => setGym({ ...gym, city: e.target.value })} />
              <Input label="State" value={gym.state} onChange={(e) => setGym({ ...gym, state: e.target.value })} />
              <Input label="PIN code" value={gym.pinCode} onChange={(e) => setGym({ ...gym, pinCode: e.target.value })} />
            </div>
          </Card>
        </form>
      )}

      {tab === 'profile' && (
        <form onSubmit={saveProfile}>
          <Card
            title="My Profile"
            subtitle={`Signed in as ${user?.role ?? ''}`}
            actions={<Button type="submit" size="sm" loading={saving} icon={<Save className="h-4 w-4" />}>Save Changes</Button>}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full name *" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              <Input label="Email *" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
              <Input label="Phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
            </div>
            <p className="mt-4 text-xs text-slate-400">Password management is handled by the system administrator.</p>
          </Card>
        </form>
      )}

      {tab === 'app' && (
        <form onSubmit={saveApp}>
          <Card
            title="App Settings"
            subtitle="Formatting and notification preferences"
            actions={<Button type="submit" size="sm" loading={saving} icon={<Save className="h-4 w-4" />}>Save Changes</Button>}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Currency" options={CURRENCIES} value={app.currency} onChange={(e) => setApp({ ...app, currency: e.target.value })} />
              <Select label="Date format" options={DATE_FORMATS} value={app.dateFormat} onChange={(e) => setApp({ ...app, dateFormat: e.target.value })} />
            </div>
            <div className="mt-6 space-y-3">
              <ToggleRow
                label="Expiring soon alerts"
                description="Notify when a membership is within 30 days of expiry"
                checked={app.expiringSoonNotification}
                onChange={(value) => setApp({ ...app, expiringSoonNotification: value })}
              />
              <ToggleRow
                label="Expired membership alerts"
                description="Notify when a membership has expired"
                checked={app.expiredNotification}
                onChange={(value) => setApp({ ...app, expiredNotification: value })}
              />
              <ToggleRow
                label="Payment received alerts"
                description="Notify when a payment is recorded"
                checked={app.paymentNotification}
                onChange={(value) => setApp({ ...app, paymentNotification: value })}
              />
            </div>
          </Card>
        </form>
      )}
    </div>
  );
}

function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-4 py-3">
      <div>
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-brand-700' : 'bg-slate-300'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`}
        />
      </button>
    </div>
  );
}