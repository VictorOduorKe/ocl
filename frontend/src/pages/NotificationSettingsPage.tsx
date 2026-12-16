import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { notificationApi } from '../services/api';

interface NotificationPreferences {
  emailNotifications: boolean;
  inAppNotifications: boolean;
  smsNotifications: boolean;
  frequency: 'INSTANT' | 'DAILY_DIGEST' | 'WEEKLY_DIGEST';
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

interface NotificationPreferencesResponse {
  email_notifications: boolean;
  in_app_notifications: boolean;
  sms_notifications: boolean;
  frequency: NotificationPreferences['frequency'];
  quiet_hours_enabled: boolean;
  quiet_hours_start: string | null;
  quiet_hours_end: string | null;
}

function fromApiPreferences(data: NotificationPreferencesResponse): NotificationPreferences {
  return {
    emailNotifications: data.email_notifications,
    inAppNotifications: data.in_app_notifications,
    smsNotifications: data.sms_notifications,
    frequency: data.frequency,
    quietHoursEnabled: data.quiet_hours_enabled,
    quietHoursStart: String(data.quiet_hours_start || '22:00').slice(0, 5),
    quietHoursEnd: String(data.quiet_hours_end || '07:00').slice(0, 5)
  };
}

export default function NotificationSettingsPage() {
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function loadPreferences() {
    setLoading(true);
    setError(null);
    try {
      const response = await notificationApi.getPreferences();
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Notification preferences are unavailable.');
      }
      setPreferences(fromApiPreferences(response.data));
    } catch (requestError: any) {
      setError(requestError.message || 'Could not load notification preferences.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPreferences();
  }, []);

  function updatePreference<K extends keyof NotificationPreferences>(
    key: K,
    value: NotificationPreferences[K]
  ) {
    setPreferences((current) => current ? { ...current, [key]: value } : current);
    setSaved(false);
  }

  async function savePreferences(event: React.FormEvent) {
    event.preventDefault();
    if (!preferences) return;

    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const response = await notificationApi.updatePreferences({
        emailNotifications: preferences.emailNotifications,
        inAppNotifications: preferences.inAppNotifications,
        smsNotifications: preferences.smsNotifications,
        frequency: preferences.frequency,
        quietHoursEnabled: preferences.quietHoursEnabled,
        quietHoursStart: preferences.quietHoursStart,
        quietHoursEnd: preferences.quietHoursEnd
      });
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Notification preferences were not saved.');
      }
      setPreferences(fromApiPreferences(response.data));
      setSaved(true);
    } catch (requestError: any) {
      setError(requestError.message || 'Could not save notification preferences.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="border-b border-slate-200 pb-5">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-700">Account Settings</p>
          <h1 className="mt-1 text-2xl font-black text-slate-900">Notification Preferences</h1>
          <p className="mt-1 text-sm text-slate-600">Choose the delivery channels and timing supported for your account.</p>
        </header>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {saved && (
          <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800" role="status">
            <CheckCircle2 className="h-4 w-4" /> Preferences saved.
          </p>
        )}

        {loading ? (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600" role="status">
            Loading preferences…
          </p>
        ) : !preferences ? (
          <button type="button" onClick={loadPreferences} className="min-h-10 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white">
            Try again
          </button>
        ) : (
          <form onSubmit={savePreferences} className="space-y-5">
            <fieldset className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
              <legend className="px-1 text-sm font-bold text-slate-900">Delivery channels</legend>
              {([
                ['emailNotifications', 'Email notifications'],
                ['inAppNotifications', 'In-app notifications'],
                ['smsNotifications', 'SMS notifications']
              ] as const).map(([key, label]) => (
                <label key={key} className="flex min-h-11 items-center gap-3 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={preferences[key]}
                    onChange={(event) => updatePreference(key, event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-navy-900 focus:ring-gold-500"
                  />
                  {label}
                </label>
              ))}
            </fieldset>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <label htmlFor="notification-frequency" className="block text-sm font-bold text-slate-900">
                Email frequency
              </label>
              <select
                id="notification-frequency"
                value={preferences.frequency}
                onChange={(event) => updatePreference('frequency', event.target.value as NotificationPreferences['frequency'])}
                className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 sm:max-w-sm"
              >
                <option value="INSTANT">Instant</option>
                <option value="DAILY_DIGEST">Daily digest</option>
                <option value="WEEKLY_DIGEST">Weekly digest</option>
              </select>
            </div>

            <fieldset className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
              <legend className="px-1 text-sm font-bold text-slate-900">Quiet hours</legend>
              <label className="flex min-h-11 items-center gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={preferences.quietHoursEnabled}
                  onChange={(event) => updatePreference('quietHoursEnabled', event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-navy-900 focus:ring-gold-500"
                />
                Pause notifications during quiet hours
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm text-slate-700">
                  Start
                  <input
                    type="time"
                    disabled={!preferences.quietHoursEnabled}
                    value={preferences.quietHoursStart}
                    onChange={(event) => updatePreference('quietHoursStart', event.target.value)}
                    className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 disabled:bg-slate-100"
                  />
                </label>
                <label className="text-sm text-slate-700">
                  End
                  <input
                    type="time"
                    disabled={!preferences.quietHoursEnabled}
                    value={preferences.quietHoursEnd}
                    onChange={(event) => updatePreference('quietHoursEnd', event.target.value)}
                    className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 disabled:bg-slate-100"
                  />
                </label>
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={saving}
              className="min-h-11 rounded-lg bg-navy-900 px-5 text-sm font-bold text-white hover:bg-navy-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save preferences'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
