import React, { useCallback, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  PlusCircle,
  ShieldCheck,
  MapPin,
  Vote,
  Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificationApi, participationApi, reportApi } from '../services/api';
import StatCard from '../components/dashboard/StatCard';
import QuickActionCard from '../components/dashboard/QuickActionCard';
import RecentActivity, { DashboardActivity } from '../components/dashboard/RecentActivity';
import CivicInfoCard from '../components/dashboard/CivicInfoCard';

interface DashboardStats {
  totalReports: number;
  pendingReports: number;
  activeReports: number;
  resolvedReports: number;
  petitionsSigned: number;
  unreadNotifications: number;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<DashboardActivity[]>([]);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setDashboardLoading(true);
    setDashboardError(null);

    try {
      const [summaryResponse, reportsResponse, petitionsResponse, notificationsResponse] = await Promise.all([
        reportApi.getMySummary(),
        reportApi.getMyReports({ page: 1, limit: 5 }),
        participationApi.getMyPetitions({ page: 1, limit: 5 }),
        notificationApi.getUnreadCount()
      ]);

      if (!summaryResponse.success || !summaryResponse.data?.byStatus) {
        throw new Error(summaryResponse.message || 'Report statistics are unavailable.');
      }
      if (!reportsResponse.success || !Array.isArray(reportsResponse.data)) {
        throw new Error(reportsResponse.message || 'Recent reports are unavailable.');
      }
      if (!petitionsResponse.success || !Array.isArray(petitionsResponse.data)) {
        throw new Error(petitionsResponse.message || 'Petition activity is unavailable.');
      }
      if (!notificationsResponse.success || typeof notificationsResponse.unreadCount !== 'number') {
        throw new Error(notificationsResponse.message || 'Notification totals are unavailable.');
      }

      const byStatus = summaryResponse.data.byStatus;
      const statusCount = (status: string) => Number(byStatus[status] || 0);
      setStats({
        totalReports: Number(summaryResponse.data.total || 0),
        pendingReports: statusCount('Submitted'),
        activeReports: ['Under Review', 'Verified', 'Assigned', 'In Progress']
          .reduce((total, status) => total + statusCount(status), 0),
        resolvedReports: statusCount('Resolved') + statusCount('Closed'),
        petitionsSigned: Number(petitionsResponse.pagination?.total ?? petitionsResponse.data.length),
        unreadNotifications: notificationsResponse.unreadCount
      });

      const recentActivities: DashboardActivity[] = [
        ...reportsResponse.data.map((report: any) => ({
          id: `report-${report.id}`,
          kind: 'report' as const,
          title: 'Report submitted',
          description: `${report.title} · ${report.reference}`,
          date: report.created_at,
          href: `/reports/${encodeURIComponent(report.reference)}`
        })),
        ...petitionsResponse.data.map((participation: any) => ({
          id: `petition-${participation.id}`,
          kind: 'petition' as const,
          title: 'Petition signed',
          description: participation.petition.title,
          date: participation.signed_at,
          href: `/participate/petitions/${participation.petition.id}`
        }))
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);

      setActivities(recentActivities);
    } catch (error: any) {
      setStats(null);
      setActivities([]);
      setDashboardError(error.message || 'We could not load your dashboard data.');
    } finally {
      setDashboardLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-navy-900 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">

      <div className="flex-1 w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-8 space-y-8">
        {/* Header Greeting */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-navy-800 bg-navy-50 border border-navy-200 px-2.5 py-0.5 rounded-full">
                Citizen Workspace
              </span>
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {user?.county || 'Kenya'} County
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Habari, {user?.fullName?.split(' ')[0]}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Welcome to your sovereign civic dashboard. Track your community reports and active civic participation.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/reports/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-navy-900 text-white font-bold text-xs rounded-xl hover:bg-navy-950 transition-colors border-b-2 border-gold-500 shadow-sm"
            >
              <PlusCircle className="w-4 h-4 text-gold-400" />
              New Report
            </Link>
          </div>
        </div>

        {dashboardError && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between" role="alert">
            <span>{dashboardError}</span>
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-300 bg-white px-3 font-semibold hover:bg-red-100"
            >
              <AlertCircle className="h-4 w-4" /> Retry
            </button>
          </div>
        )}

        {/* Real Metrics Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 2xl:grid-cols-6 sm:gap-6" aria-busy={dashboardLoading}>
          <Link to="/reports/my" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500">
            <StatCard title="Reports submitted" count={stats?.totalReports ?? '—'} subtext="All report statuses" icon={FileText} statusColor="navy" />
          </Link>
          <Link to="/reports/my" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500">
            <StatCard title="Pending review" count={stats?.pendingReports ?? '—'} subtext="Submitted, awaiting review" icon={Clock} statusColor="amber" />
          </Link>
          <Link to="/reports/my" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500">
            <StatCard title="Being handled" count={stats?.activeReports ?? '—'} subtext="Under review or in progress" icon={AlertCircle} statusColor="blue" />
          </Link>
          <Link to="/reports/my" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500">
            <StatCard title="Resolved / closed" count={stats?.resolvedReports ?? '—'} subtext="Resolved or closed reports" icon={CheckCircle} statusColor="green" />
          </Link>
          <Link to="/my-petitions" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500">
            <StatCard title="Petitions signed" count={stats?.petitionsSigned ?? '—'} subtext="Your recorded participation" icon={Vote} statusColor="gold" />
          </Link>
          <Link to="/notifications" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500">
            <StatCard title="Unread notifications" count={stats?.unreadNotifications ?? '—'} subtext="Updates for your account" icon={Bell} statusColor="blue" />
          </Link>
        </div>

        {/* Quick Actions Grid */}
        <div>
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">
            Citizen Services
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 sm:gap-6">
            <QuickActionCard
              title="File Incident Report"
              description="Report public infrastructure faults, utility outages, or governance concerns."
              to="/reports/new"
              icon={FileText}
              badge="Article 35"
            />
            <QuickActionCard
              title="My Reports"
              description="Find your references and follow report status updates."
              to="/reports/my"
              icon={FileText}
            />
            <QuickActionCard
              title="My Petitions"
              description="Review petitions you have signed and their current status."
              to="/my-petitions"
              icon={Vote}
            />
            <QuickActionCard
              title="AI Information Check"
              description="Verify news and public claims against canonical government gazettes."
              to="/verify"
              icon={ShieldCheck}
              badge="Gemini 2.5"
            />
            <QuickActionCard
              title="Civic Petitions"
              description="Start or sign community petitions to trigger county assembly action."
              to="/petitions"
              icon={Vote}
              badge="Article 119"
            />
            <QuickActionCard
              title="Notifications"
              description="Read updates and alerts associated with your account."
              to="/notifications"
              icon={Bell}
            />
          </div>
        </div>

        {/* Recent Activity and Civic Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RecentActivity activities={activities} loading={dashboardLoading} />
          </div>
          <div className="space-y-4">
            <CivicInfoCard
              title="County Liaison Response Times"
              content="Standard Service Level Agreements ensure reports are triaged within 24 hours and routed to county assemblies."
              icon={Clock}
            />
            <CivicInfoCard
              title="Immutable Security Ledger"
              content="All public reports are preserved with cryptographic SHA-256 hash chains for tamper-proof public scrutiny."
              icon={ShieldCheck}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
