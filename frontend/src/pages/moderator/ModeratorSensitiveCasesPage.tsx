import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Eye, RefreshCw, Lock } from 'lucide-react';
import { moderatorApi } from '../../services/api';

interface SensitiveCaseItem {
  id: number;
  reference: string;
  title: string;
  description: string;
  county?: string;
  created_at: string;
}

export default function ModeratorSensitiveCasesPage() {
  const [cases, setCases] = useState<SensitiveCaseItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const res = await moderatorApi.getSensitiveCases();
      if (res?.success) {
        setCases(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
              Sensitive Cases & Whistleblower Reports
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-800 border border-red-200">
              High Discretion
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Cases flagged for whistleblowing, public safety emergencies, or critical civic sensitivity.
          </p>
        </div>

        <button
          onClick={fetchCases}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors shadow-2xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-stone-500" />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-red-800 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : cases.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-stone-200 p-8 shadow-xs">
          <ShieldAlert className="w-10 h-10 text-stone-400 mx-auto mb-3" />
          <h2 className="text-base font-bold text-navy-950">No Active Sensitive Cases</h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
            There are currently no reports flagged as sensitive or critical in the system.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs divide-y divide-stone-100">
          {cases.map((item) => (
            <div key={item.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-red-50/20">
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-navy-900 bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                    {item.reference}
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-200 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-red-700" />
                    Protected
                  </span>
                  <span className="text-xs font-semibold text-stone-600">
                    {item.county || 'National'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-navy-950 truncate">{item.title}</h3>
                <p className="text-xs text-stone-600 line-clamp-1">{item.description}</p>
              </div>

              <Link
                to={`/admin/incidents/${item.reference}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-900 hover:bg-red-950 text-white text-xs font-semibold rounded-lg transition-colors shadow-2xs shrink-0"
              >
                <Eye className="w-3.5 h-3.5 text-red-200" />
                <span>Examine Confidential File</span>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
