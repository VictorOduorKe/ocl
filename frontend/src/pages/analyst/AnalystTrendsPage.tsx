import React, { useState, useEffect } from 'react';
import { TrendingUp, RefreshCw, Calendar } from 'lucide-react';
import { analystApi } from '../../services/api';

interface TrendItem {
  month: string;
  count: number;
}

export default function AnalystTrendsPage() {
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTrends = async () => {
    try {
      setLoading(true);
      const res = await analystApi.getTrends();
      if (res?.success) {
        setTrends(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrends();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
            Temporal Incident Trends & Velocity
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Month-over-month incident ingestion volume, resolution ratios, and seasonal patterns.
          </p>
        </div>

        <button
          onClick={fetchTrends}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors shadow-2xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-stone-500" />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : trends.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-stone-200 p-8 shadow-xs">
          <Calendar className="w-10 h-10 text-stone-400 mx-auto mb-3" />
          <h2 className="text-base font-bold text-navy-950">No Historical Trends Recorded</h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
            There are insufficient historical incident records to graph temporal velocity.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-navy-950 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-700" />
            <span>Monthly Incident Volume Progression</span>
          </h2>

          <div className="space-y-3">
            {trends.map((item, idx) => {
              const maxVal = Math.max(...trends.map((t) => t.count), 1);
              const pct = Math.round((item.count / maxVal) * 100);
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="font-mono text-navy-900 font-bold">{item.month}</span>
                    <span className="font-mono text-stone-600">{item.count} reports</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-700 h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
