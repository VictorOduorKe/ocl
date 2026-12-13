import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { analystApi } from '../../services/api';

interface IncidentReportRow {
  id: number;
  reference: string;
  title: string;
  category_name?: string;
  county?: string;
  ward?: string;
  severity: string;
  status: string;
  created_at: string;
}

export default function AnalystReportsPage() {
  const [reports, setReports] = useState<IncidentReportRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await analystApi.getReports({ limit: 30 });
      if (res?.success) {
        setReports(res.data?.reports || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
            Anonymized Civic Incident Datasets
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Data minimized reporting dataset for statistical inquiry (sensitive PII excluded server-side).
          </p>
        </div>

        <button
          onClick={fetchReports}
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
        <div className="bg-white border border-stone-200 rounded-xl overflow-x-auto shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">County / Ward</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-stone-50/50">
                  <td className="py-3 px-4 font-mono font-bold text-navy-900">{r.reference}</td>
                  <td className="py-3 px-4 font-medium text-navy-950 max-w-xs truncate">{r.title}</td>
                  <td className="py-3 px-4 text-stone-600">{r.category_name || 'General'}</td>
                  <td className="py-3 px-4 text-stone-600">{r.county} {r.ward ? `• ${r.ward}` : ''}</td>
                  <td className="py-3 px-4 font-semibold">{r.severity}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded font-semibold text-[10px] bg-stone-100 text-stone-700">
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-stone-400">{new Date(r.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
