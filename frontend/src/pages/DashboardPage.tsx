import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  PlusCircle,
  ShieldCheck,
  Radio,
  MapPin,
  Vote
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { reportApi } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatCard from '../components/dashboard/StatCard';
import QuickActionCard from '../components/dashboard/QuickActionCard';
import RecentActivity from '../components/dashboard/RecentActivity';
import CivicInfoCard from '../components/dashboard/CivicInfoCard';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    submitted: 0,
    underReview: 0,
    inProgress: 0,
    resolved: 0
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await reportApi.getMyStats();
        if (res.success && res.stats) {
          setStats(res.stats);
        }
      } catch (err: any) {
        console.warn('[Dashboard] Could not load user report stats:', err.message);
      }
    }
    if (user) {
      loadStats();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-navy-900 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-8 space-y-8">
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

        {/* Real Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            title="Total Submitted"
            count={stats.submitted}
            subtext="Community reports filed"
            icon={FileText}
            statusColor="navy"
          />
          <StatCard
            title="Under Review"
            count={stats.underReview}
            subtext="Under staff review"
            icon={Clock}
            statusColor="amber"
          />
          <StatCard
            title="Action Ongoing"
            count={stats.inProgress}
            subtext="Assigned to county liaison"
            icon={AlertCircle}
            statusColor="blue"
          />
          <StatCard
            title="Resolved"
            count={stats.resolved}
            subtext="Fully resolved & verified"
            icon={CheckCircle}
            statusColor="green"
          />
        </div>

        {/* Quick Actions Grid */}
        <div>
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">
            Citizen Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <QuickActionCard
              title="File Incident Report"
              description="Report public infrastructure faults, utility outages, or governance concerns."
              to="/reports/new"
              icon={FileText}
              badge="Article 35"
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
          </div>
        </div>

        {/* Recent Activity and Civic Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RecentActivity onReportClick={() => navigate('/reports/new')} />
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
      </main>

      <Footer />
    </div>
  );
}
