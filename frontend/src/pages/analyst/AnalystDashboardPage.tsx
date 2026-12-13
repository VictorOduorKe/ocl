import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  MapPin,
  TrendingUp,
  Download,
  FileSpreadsheet,
  RefreshCw,
  Vote,
  PieChart,
  AlertTriangle
} from 'lucide-react';
import { analystApi } from '../../services/api';

interface CategoryDist {
  category_name: string;
  count: number;
}

interface CountyDist {
  county: string;
  count: number;
}

interface AnalystDashboardData {
  summary: {
    totalReports?: number;
    resolutionRate?: number;
    totalSignatures?: number;
    totalPetitions?: number;
    totalHearings?: number;
    totalFeedback?: number;
  };
  categoryDistribution: CategoryDist[];
  countyDistribution: CountyDist[];
  recentTrends: any[];
}

export default function AnalystDashboardPage() {
  const [data, setData] = useState<AnalystDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await analystApi.getDashboard();
      if (res?.success) {
        setData(res.data);
      } else {
        setError(res?.message || 'Failed to load analytics dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with analytics API');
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
          <div className="w-8 h-8 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-stone-500 font-medium">Aggregating civic intelligence...</p>
        </div>
      </div>
    );
  }

  const summary = data?.summary || {};
  const categoryDistribution = data?.categoryDistribution || [];
  const countyDistribution = data?.countyDistribution || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
              Civic Intelligence & Analytics
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              Verified Data
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Nationwide incident statistics, demographic and county distribution, time-series velocity, and authorized exports.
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
            to="/analyst/exports"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-900 text-white text-xs font-semibold rounded-lg hover:bg-emerald-950 transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-emerald-200" />
            <span>Export Datasets</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs sm:text-sm font-semibold text-red-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Incidents */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Total Recorded</span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-lg border border-blue-200">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-2 font-mono">
            {summary.totalReports ?? 0}
          </p>
          <div className="mt-2 text-[11px] text-stone-500">
            Citizen reports ingested
          </div>
        </div>

        {/* Resolution Rate */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Resolution Rate</span>
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-2 font-mono">
            {summary.resolutionRate ?? 0}%
          </p>
          <div className="mt-2 text-[11px] text-stone-500">
            Status transitioned to resolved
          </div>
        </div>

        {/* Total Petition Signatures */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Signatures Collected</span>
            <div className="p-2 bg-purple-50 text-purple-700 rounded-lg border border-purple-200">
              <Vote className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-2 font-mono">
            {summary.totalSignatures ?? 0}
          </p>
          <div className="mt-2 text-[11px] text-stone-500">
            Across {summary.totalPetitions ?? 0} petitions
          </div>
        </div>

        {/* Civic Hearings */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Public Hearings</span>
            <div className="p-2 bg-amber-50 text-amber-700 rounded-lg border border-amber-200">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-2 font-mono">
            {summary.totalHearings ?? 0}
          </p>
          <div className="mt-2 text-[11px] text-stone-500">
            {summary.totalFeedback ?? 0} citizen feedbacks
          </div>
        </div>
      </div>

      {/* Main Analytics Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div>
              <h2 className="text-sm font-bold text-navy-950 flex items-center gap-1.5">
                <PieChart className="w-4 h-4 text-emerald-700" />
                <span>Incident Distribution by Category</span>
              </h2>
              <p className="text-xs text-stone-500">Categorical clustering of civic concerns</p>
            </div>
            <Link to="/analyst/insights" className="text-xs font-semibold text-emerald-700 hover:underline">
              Deep Dive →
            </Link>
          </div>

          <div className="space-y-3">
            {categoryDistribution.length === 0 ? (
              <p className="text-xs text-stone-500 py-4 text-center">No category distribution data.</p>
            ) : (
              categoryDistribution.map((cat, idx) => {
                const maxCount = categoryDistribution[0]?.count || 1;
                const pct = Math.round((cat.count / maxCount) * 100);
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-navy-900 font-semibold">{cat.category_name}</span>
                      <span className="font-mono text-stone-600">{cat.count} reports</span>
                    </div>
                    <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-700 h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Geographic Hotspots (Counties) */}
        <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div>
              <h2 className="text-sm font-bold text-navy-950 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-700" />
                <span>Top Reporting Counties</span>
              </h2>
              <p className="text-xs text-stone-500">Regional geographic incidence volume</p>
            </div>
            <Link to="/analyst/geographic" className="text-xs font-semibold text-emerald-700 hover:underline">
              Map View →
            </Link>
          </div>

          <div className="space-y-3">
            {countyDistribution.length === 0 ? (
              <p className="text-xs text-stone-500 py-4 text-center">No county distribution data.</p>
            ) : (
              countyDistribution.map((county, idx) => {
                const maxCount = countyDistribution[0]?.count || 1;
                const pct = Math.round((county.count / maxCount) * 100);
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-navy-900 font-semibold">{county.county}</span>
                      <span className="font-mono text-stone-600">{county.count} reports</span>
                    </div>
                    <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-navy-800 h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
