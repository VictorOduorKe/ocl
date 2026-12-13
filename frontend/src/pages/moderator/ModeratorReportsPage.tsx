import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Eye, RefreshCw } from 'lucide-react';
import { moderatorApi } from '../../services/api';

interface ModeratorReportItem {
  id: number;
  reference: string;
  title: string;
  description: string;
  status: string;
  county?: string;
}

export default function ModeratorReportsPage() {
  const [reports, setReports] = useState<ModeratorReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await moderatorApi.getReports({ limit: 30 });
      if (res?.success) {
        setReports(res.data?.items || []);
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
            Moderator Incident Reports
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Review civic incident cases, adjust investigation notes, update triage status, and coordinate referrals.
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
          <div className="w-8 h-8 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs divide-y divide-stone-100">
          {reports.map((report) => (
            <div key={report.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/50">
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-navy-900 bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                    {report.reference}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    {report.status}
                  </span>
                  <span className="text-xs text-stone-500">{report.county}</span>
                </div>
                <h3 className="text-sm font-bold text-navy-950 truncate">{report.title}</h3>
                <p className="text-xs text-stone-600 line-clamp-1">{report.description}</p>
              </div>

              <Link
                to={`/admin/incidents/${report.reference}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold rounded-lg transition-colors shadow-2xs shrink-0"
              >
                <Eye className="w-3.5 h-3.5 text-blue-200" />
                <span>Examine Case</span>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
