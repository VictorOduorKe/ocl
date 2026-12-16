import React, { useCallback, useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { apiClient } from '../../services/api';

interface SystemHealth {
  status: 'ok' | 'degraded';
  checked_at: string;
  checks: {
    database: 'connected' | 'unavailable';
  };
}

export default function AdminHealthStatusPage() {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHealth = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const response = await apiClient.get('/health');
      const result = response.data?.data;
      if (
        !response.data?.success ||
        !result ||
        !['ok', 'degraded'].includes(result.status) ||
        !['connected', 'unavailable'].includes(result.checks?.database)
      ) {
        throw new Error('The system health response was invalid.');
      }

      setHealth(result);
    } catch {
      setError('System health information is currently unavailable. Try again shortly.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  const isHealthy = health?.status === 'ok';

  return (
    <div className="space-y-6 max-w-screen-2xl mx-auto">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 font-serif tracking-tight">
            System Health
          </h2>
          <p className="text-sm text-stone-500 mt-0.5">
            Current application dependency checks for administrators.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadHealth(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-navy-900 bg-white border border-stone-300 rounded-xl shadow-sm hover:bg-stone-50 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-sm text-stone-500" role="status">
          Checking system status…
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700" role="alert">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" />
            {error}
          </div>
        </div>
      ) : health ? (
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm" aria-live="polite">
          <div className="flex items-center justify-between gap-4 border-b border-stone-100 pb-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${isHealthy ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                {isHealthy ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
              </div>
              <div>
                <h3 className="text-sm font-bold text-navy-950">Application status</h3>
                <p className={`text-xs font-semibold ${isHealthy ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {isHealthy ? 'Operational' : 'Degraded'}
                </p>
              </div>
            </div>
            <Activity className="h-5 w-5 text-stone-400" aria-hidden="true" />
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-stone-800">Database connectivity</p>
              <p className="text-xs text-stone-500">Connection status only; diagnostic details are not exposed.</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${health.checks.database === 'connected' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
              {health.checks.database === 'connected' ? 'Connected' : 'Unavailable'}
            </span>
          </div>

          <p className="border-t border-stone-100 pt-3 text-[11px] text-stone-400">
            Last checked: <time dateTime={health.checked_at}>{new Date(health.checked_at).toLocaleString()}</time>
          </p>
        </section>
      ) : null}
    </div>
  );
}
