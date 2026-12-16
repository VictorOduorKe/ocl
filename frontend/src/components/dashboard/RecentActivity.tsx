import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Vote } from 'lucide-react';

export interface DashboardActivity {
  id: string;
  kind: 'report' | 'petition';
  title: string;
  description: string;
  date: string;
  href: string;
}

interface RecentActivityProps {
  activities: DashboardActivity[];
  loading: boolean;
}

export default function RecentActivity({ activities, loading }: RecentActivityProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-sm font-bold text-slate-900">Recent Civic Activity</h2>
        <span className="text-xs text-slate-500">Reports and petitions</span>
      </div>

      {loading ? (
        <p className="py-6 text-center text-sm text-slate-500" role="status">Loading your activity…</p>
      ) : activities.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm font-semibold text-slate-800">No activity to show yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Reports you submit and petitions you sign will appear here.
          </p>
          <Link
            to="/reports/new"
            className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-navy-900 px-4 text-xs font-semibold text-white hover:bg-navy-950"
          >
            Submit a report
          </Link>
        </div>
      ) : (
        <ol className="divide-y divide-slate-100">
          {activities.map((activity) => {
            const Icon = activity.kind === 'report' ? FileText : Vote;
            const date = new Date(activity.date);
            const dateLabel = Number.isNaN(date.getTime())
              ? activity.date
              : date.toLocaleString('en-KE', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });

            return (
              <li key={activity.id}>
                <Link
                  to={activity.href}
                  className="flex items-start gap-3 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-navy-200 bg-navy-50 text-navy-900">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-slate-900">{activity.title}</span>
                    <span className="mt-0.5 block truncate text-xs text-slate-600">{activity.description}</span>
                    <time dateTime={activity.date} className="mt-1 block text-[11px] text-slate-500">
                      {dateLabel}
                    </time>
                  </span>
                  <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-3 flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-xs font-semibold">
        <Link to="/reports/my" className="text-navy-900 hover:underline">All reports</Link>
        <Link to="/my-petitions" className="text-navy-900 hover:underline">My petitions</Link>
      </div>
    </section>
  );
}
