import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Eye, RefreshCw, MapPin } from 'lucide-react';
import { countyLiaisonApi } from '../../services/api';

interface LiaisonReportItem {
  id: number;
  reference: string;
  title: string;
  description?: string;
  status: string;
  sub_county?: string;
  ward?: string;
  created_at: string;
}

export default function CountyLiaisonReportsPage() {
  const [reports, setReports] = useState<LiaisonReportItem[]>([]);
  const [county, setCounty] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await countyLiaisonApi.getReports();
      if (res?.success) {
        setReports(res.data?.reports || []);
        setCounty(res.data?.county || '');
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
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
              {county} County Incident Reports
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
              <MapPin className="w-3 h-3 text-amber-700" />
              <span>{county} Jurisdiction</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Complete feed of civic incident cases filed by citizens within {county} County.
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
          <div className="w-8 h-8 border-4 border-amber-900 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-stone-200 p-8 shadow-xs">
          <FileText className="w-10 h-10 text-stone-400 mx-auto mb-3" />
          <h2 className="text-base font-bold text-navy-950">No Reports Logged</h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
            No incident reports have been filed in {county} County yet.
          </p>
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
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                    {report.status}
                  </span>
                  <span className="text-xs text-stone-500">
                    {report.sub_county || report.ward || county}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-navy-950 truncate">{report.title}</h3>
                <p className="text-xs text-stone-600 line-clamp-1">{report.description}</p>
              </div>

              <Link
                to={`/admin/incidents/${report.reference}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-900 hover:bg-amber-950 text-white text-xs font-semibold rounded-lg transition-colors shadow-2xs shrink-0"
              >
                <Eye className="w-3.5 h-3.5 text-amber-200" />
                <span>Examine Report</span>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
