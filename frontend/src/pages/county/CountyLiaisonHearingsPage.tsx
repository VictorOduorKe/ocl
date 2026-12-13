import React, { useState, useEffect } from 'react';
import { Calendar, RefreshCw, MapPin } from 'lucide-react';
import { countyLiaisonApi } from '../../services/api';

interface HearingItem {
  id: number;
  title: string;
  description?: string;
  venue: string;
  county: string;
  hearing_date: string;
  status: string;
}

export default function CountyLiaisonHearingsPage() {
  const [hearings, setHearings] = useState<HearingItem[]>([]);
  const [county, setCounty] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchHearings = async () => {
    try {
      setLoading(true);
      const res = await countyLiaisonApi.getHearings();
      if (res?.success) {
        setHearings(res.data?.hearings || []);
        setCounty(res.data?.county || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHearings();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
            {county} Public Budget Hearings
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Schedule, manage venues, and review citizen attendance for county public hearings in {county}.
          </p>
        </div>

        <button
          onClick={fetchHearings}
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
      ) : hearings.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-stone-200 p-8 shadow-xs">
          <Calendar className="w-10 h-10 text-stone-400 mx-auto mb-3" />
          <h2 className="text-base font-bold text-navy-950">No Hearings Scheduled</h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
            No public budget hearings are currently scheduled in {county} County.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs divide-y divide-stone-100">
          {hearings.map((h) => (
            <div key={h.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/50">
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {h.status}
                  </span>
                  <span className="text-xs text-stone-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-stone-400" />
                    {h.venue}, {h.county}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-navy-950 truncate">{h.title}</h3>
                <p className="text-xs text-stone-600 line-clamp-1">{h.description}</p>
                <p className="text-[11px] text-stone-400">
                  Scheduled for: <span className="font-semibold text-stone-700">{new Date(h.hearing_date).toLocaleString()}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
