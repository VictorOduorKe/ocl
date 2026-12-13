import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Inbox,
  AlertTriangle,
  ShieldAlert,
  Vote,
  FileText,
  Clock,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Eye
} from 'lucide-react';
import { moderatorApi } from '../../services/api';

interface UrgentQueueItem {
  id: number;
  reference: string;
  title: string;
  severity: string;
  is_sensitive?: number | boolean;
  county?: string;
  created_at: string;
}

interface RecentActionItem {
  id: number;
  reference: string;
  title: string;
  status: string;
  actor_name?: string;
  updated_at: string;
}

interface ModeratorDashboardData {
  metrics: {
    pendingReportsCount?: number;
    sensitiveCasesCount?: number;
    pendingPetitionsCount?: number;
    pendingFeedbackCount?: number;
  };
  urgentQueue: UrgentQueueItem[];
  recentActions: RecentActionItem[];
}

export default function ModeratorDashboardPage() {
  const [data, setData] = useState<ModeratorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await moderatorApi.getDashboard();
      if (res?.success) {
        setData(res.data);
      } else {
        setError(res?.message || 'Failed to load moderator dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with moderation API');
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
          <div className="w-8 h-8 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-stone-500 font-medium">Loading moderation queue...</p>
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const urgentQueue = data?.urgentQueue || [];
  const recentActions = data?.recentActions || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
              Moderator Command Center
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
              Active Triage
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Review civic incident submissions, triage sensitive reports, and moderate citizen participation workflows.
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
            to="/moderator/queue"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-900 text-white text-xs font-semibold rounded-lg hover:bg-blue-950 transition-colors shadow-xs"
          >
            <Inbox className="w-3.5 h-3.5 text-blue-200" />
            <span>Open Triage Queue</span>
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
        {/* Pending Reports */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Reports Pending</span>
            <div className="p-2 bg-amber-50 text-amber-700 rounded-lg border border-amber-200">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-2 font-mono">
            {metrics.pendingReportsCount ?? 0}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-stone-500">Needs review</span>
            <Link to="/moderator/queue" className="text-blue-700 font-semibold hover:underline">
              Triage →
            </Link>
          </div>
        </div>

        {/* Sensitive Cases */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Sensitive / Critical</span>
            <div className="p-2 bg-red-50 text-red-700 rounded-lg border border-red-200">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-red-600 mt-2 font-mono">
            {metrics.sensitiveCasesCount ?? 0}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-stone-500">High priority</span>
            <Link to="/moderator/sensitive-cases" className="text-red-700 font-semibold hover:underline">
              Inspect →
            </Link>
          </div>
        </div>

        {/* Petitions for Review */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Active Petitions</span>
            <div className="p-2 bg-purple-50 text-purple-700 rounded-lg border border-purple-200">
              <Vote className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-2 font-mono">
            {metrics.pendingPetitionsCount ?? 0}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-stone-500">Citizen initiatives</span>
            <Link to="/moderator/petitions" className="text-purple-700 font-semibold hover:underline">
              Review →
            </Link>
          </div>
        </div>

        {/* Legislative Feedback */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Policy Comments</span>
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-2 font-mono">
            {metrics.pendingFeedbackCount ?? 0}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-stone-500">Awaiting approval</span>
            <Link to="/moderator/legislative" className="text-emerald-700 font-semibold hover:underline">
              Moderate →
            </Link>
          </div>
        </div>
      </div>

      {/* Urgent Queue Preview */}
      <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div>
            <h2 className="text-sm font-bold text-navy-950">Urgent Triage Queue</h2>
            <p className="text-xs text-stone-500">Cases requiring priority assessment</p>
          </div>
          <Link
            to="/moderator/queue"
            className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1"
          >
            <span>Full Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {urgentQueue.length === 0 ? (
          <div className="text-center py-10 bg-stone-50 rounded-lg text-stone-500 text-xs">
            No urgent incident reports pending review.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {urgentQueue.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-navy-900 bg-stone-100 px-1.5 py-0.5 rounded border border-stone-200">
                      {item.reference}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      {item.severity}
                    </span>
                    <span className="text-xs text-stone-500">{item.county || 'National'}</span>
                  </div>
                  <h3 className="text-sm font-bold text-navy-950 truncate">{item.title}</h3>
                </div>

                <Link
                  to={`/admin/incidents/${item.reference}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold rounded-lg transition-colors shrink-0"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-200" />
                  <span>Review</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
