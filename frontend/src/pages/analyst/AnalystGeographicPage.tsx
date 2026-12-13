import React, { useState, useEffect } from 'react';
import { MapPin, RefreshCw } from 'lucide-react';
import { analystApi } from '../../services/api';

interface GeographicCountyData {
  county: string;
  total_reports: number;
  critical_count: number;
  resolved_count: number;
}

export default function AnalystGeographicPage() {
  const [data, setData] = useState<GeographicCountyData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchGeographic = async () => {
    try {
      setLoading(true);
      const res = await analystApi.getGeographic();
      if (res?.success) {
        setData(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGeographic();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
            Geographic Hotspots & County Distribution
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Spatial distribution of civic incidents across Kenya's 47 counties.
          </p>
        </div>

        <button
          onClick={fetchGeographic}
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
      ) : data.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-stone-200 p-8 shadow-xs">
          <MapPin className="w-10 h-10 text-stone-400 mx-auto mb-3" />
          <h2 className="text-base font-bold text-navy-950">No Geographic Data Available</h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
            Incident reports with valid county coordinates or metadata have not been recorded.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl overflow-x-auto shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">County Jurisdiction</th>
                <th className="py-3 px-4">Total Reports</th>
                <th className="py-3 px-4">Critical / Severe</th>
                <th className="py-3 px-4">Resolved</th>
                <th className="py-3 px-4">Resolution Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {data.map((c) => {
                const rate = c.total_reports > 0 ? Math.round((c.resolved_count / c.total_reports) * 100) : 0;
                return (
                  <tr key={c.county} className="hover:bg-stone-50/50">
                    <td className="py-3 px-4 font-bold text-navy-900 flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-stone-400" />
                      <span>{c.county}</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold">{c.total_reports}</td>
                    <td className="py-3 px-4 font-mono text-red-600 font-semibold">{c.critical_count}</td>
                    <td className="py-3 px-4 font-mono text-emerald-700">{c.resolved_count}</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-stone-700">{rate}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
