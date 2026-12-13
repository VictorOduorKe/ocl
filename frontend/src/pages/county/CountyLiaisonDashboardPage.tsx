import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  FileText,
  Calendar,
  Vote,
  AlertTriangle,
  RefreshCw,
  Eye,
  ArrowRight
} from 'lucide-react';
import { countyLiaisonApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface CountyReport {
  id: number;
  reference: string;
  title: string;
  status: string;
  sub_county?: string;
  ward?: string;
  created_at: string;
  category_name?: string;
}

interface CountyDashboardData {
  county: string;
  metrics: {
    totalReports?: number;
    resolvedReports?: number;
    pendingReports?: number;
    hearingsCount?: number;
    petitionsCount?: number;
    totalSignatures?: number;
  };
  recentReports: CountyReport[];
}

export default function CountyLiaisonDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<CountyDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await countyLiaisonApi.getDashboard();
      if (res?.success) {
        setData(res.data);
      } else {
        setError(res?.message || 'Failed to load county dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with county liaison API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-amber-900 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-stone-500 font-medium">Loading county jurisdiction data...</p>
        </div>
      </div>
    );
  }

  const county = data?.county || user?.assignedCounty || user?.county || 'County';
  const metrics = data?.metrics || {};
  const recentReports = data?.recentReports || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
              {county} County Liaison Office
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
              <MapPin className="w-3 h-3 text-amber-700" />
              <span>Jurisdiction: {county}</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Local incident surveillance, county public hearings administration, and grassroots civic engagement.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchDashboard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors shadow-2xs"
          >
            <RefreshCw className="w-3.5 h-3.5 text-stone-500" />
            <span>Refresh</span>
          </button>
          <Link
            to="/county-liaison/hearings"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-900 text-white text-xs font-semibold rounded-lg hover:bg-amber-950 transition-colors shadow-xs"
          >
            <Calendar className="w-3.5 h-3.5 text-amber-200" />
            <span>Manage Hearings</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs sm:text-sm font-semibold text-red-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total County Reports */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">County Reports</span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-lg border border-blue-200">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-2 font-mono">
            {metrics.totalReports ?? 0}
          </p>
          <div className="mt-2 text-[11px] text-stone-500">
            {metrics.resolvedReports ?? 0} resolved
          </div>
        </div>

        {/* Pending Review */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Pending Incidents</span>
            <div className="p-2 bg-amber-50 text-amber-700 rounded-lg border border-amber-200">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-2 font-mono">
            {metrics.pendingReports ?? 0}
          </p>
          <div className="mt-2 text-[11px] text-stone-500">
            Awaiting action
          </div>
        </div>

        {/* Public Hearings */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Public Hearings</span>
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-2 font-mono">
            {metrics.hearingsCount ?? 0}
          </p>
          <div className="mt-2 text-[11px] text-stone-500">
            Scheduled in {county}
          </div>
        </div>

        {/* County Petitions */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Local Petitions</span>
            <div className="p-2 bg-purple-50 text-purple-700 rounded-lg border border-purple-200">
              <Vote className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-2 font-mono">
            {metrics.petitionsCount ?? 0}
          </p>
          <div className="mt-2 text-[11px] text-stone-500">
            {metrics.totalSignatures ?? 0} signatures collected
          </div>
        </div>
      </div>

      {/* Recent Incidents in County */}
      <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div>
            <h2 className="text-sm font-bold text-navy-950">Recent Reports in {county}</h2>
            <p className="text-xs text-stone-500">Latest civic reports originating within your jurisdiction</p>
          </div>
          <Link
            to="/county-liaison/reports"
            className="text-xs font-semibold text-amber-800 hover:text-amber-950 inline-flex items-center gap-1"
          >
            <span>View All Reports</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentReports.length === 0 ? (
          <div className="text-center py-12 bg-stone-50 rounded-lg text-stone-500 text-xs">
            No incident reports recorded in {county} County yet.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {recentReports.map((report) => (
              <div key={report.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-navy-900 bg-stone-100 px-1.5 py-0.5 rounded border border-stone-200">
                      {report.reference}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-stone-100 text-stone-800">
                      {report.status}
                    </span>
                    <span className="text-xs text-stone-500">{report.sub_county || report.ward || county}</span>
                  </div>
                  <h3 className="text-sm font-bold text-navy-950 truncate">{report.title}</h3>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    {new Date(report.created_at).toLocaleDateString()} • {report.category_name || 'General'}
                  </p>
                </div>

                <Link
                  to={`/admin/incidents/${report.reference}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-navy-900 text-xs font-semibold rounded-lg transition-colors border border-stone-300 shrink-0"
                >
                  <Eye className="w-3.5 h-3.5 text-stone-600" />
                  <span>Inspect</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
