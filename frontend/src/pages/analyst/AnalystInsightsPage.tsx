import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { analystApi } from '../../services/api';

interface CategoryInsight {
  name: string;
  count: number;
  resolved_count?: number;
}

interface SeverityInsight {
  severity: string;
  count: number;
}

interface InsightsData {
  topCategories?: CategoryInsight[];
  severityBreakdown?: SeverityInsight[];
}

export default function AnalystInsightsPage() {
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const res = await analystApi.getInsights();
      if (res?.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
            Civic Insights & Categorical Velocity
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Breakdown of incident categories, resolution velocity, and severity distribution.
          </p>
        </div>

        <button
          onClick={fetchInsights}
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
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Categories with Resolution Counts */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-navy-950">Category Ingestion & Resolution</h2>
            <div className="divide-y divide-stone-100">
              {data?.topCategories?.map((cat) => (
                <div key={cat.name} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-navy-900 block">{cat.name}</span>
                    <span className="text-stone-400 text-[11px]">{cat.resolved_count || 0} resolved</span>
                  </div>
                  <span className="font-mono font-bold text-navy-950">{cat.count} total</span>
                </div>
              ))}
            </div>
          </div>

          {/* Severity Breakdown */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-navy-950">Severity Distribution</h2>
            <div className="space-y-3">
              {data?.severityBreakdown?.map((sev) => (
                <div key={sev.severity} className="p-3 bg-stone-50 rounded-lg border border-stone-150 flex items-center justify-between text-xs">
                  <span className="font-bold text-navy-900">{sev.severity}</span>
                  <span className="font-mono font-bold text-stone-700">{sev.count} reports</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
