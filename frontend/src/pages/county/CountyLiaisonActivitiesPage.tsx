import React, { useState, useEffect } from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import { countyLiaisonApi } from '../../services/api';

interface LiaisonActivityItem {
  id: number;
  reference: string;
  title: string;
  created_at: string;
  actor_name?: string;
  status: string;
  note?: string;
}

export default function CountyLiaisonActivitiesPage() {
  const [activities, setActivities] = useState<LiaisonActivityItem[]>([]);
  const [county, setCounty] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const res = await countyLiaisonApi.getActivities();
      if (res?.success) {
        setActivities(res.data?.activities || []);
        setCounty(res.data?.county || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
            {county} County Activity History
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Audit trail of status transitions, investigation notes, and local operations in {county}.
          </p>
        </div>

        <button
          onClick={fetchActivities}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors shadow-2xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-stone-500" />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-amber-900 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-stone-200 p-8 shadow-xs">
          <Activity className="w-10 h-10 text-stone-400 mx-auto mb-3" />
          <h2 className="text-base font-bold text-navy-950">No Activity Logged</h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
            No local operational activities have been recorded in {county} yet.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs divide-y divide-stone-100">
          {activities.map((a) => (
            <div key={a.id} className="p-4 sm:p-5 space-y-1 hover:bg-stone-50/50">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-navy-900">{a.reference} • {a.title}</span>
                <span className="text-stone-400">{new Date(a.created_at).toLocaleString()}</span>
              </div>
              <p className="text-xs text-stone-600">
                Action by <span className="font-semibold text-navy-900">{a.actor_name || 'Staff Officer'}</span>: Status updated to <span className="font-mono font-bold text-amber-800">{a.status}</span>
              </p>
              {a.note && (
                <p className="text-xs italic text-stone-500 bg-stone-50 p-2 rounded border border-stone-150 mt-1">
                  "{a.note}"
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
