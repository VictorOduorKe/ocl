import React from 'react';
import { History, FileText } from 'lucide-react';
import EmptyState from './EmptyState';

export default function RecentActivity({ onReportClick }: { onReportClick?: () => void }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-navy-900" />
          <h3 className="text-sm font-bold text-slate-900">Recent Civic Activity</h3>
        </div>
        <span className="text-[11px] font-medium text-slate-500">Last 30 Days</span>
      </div>

      <div className="py-2">
        <EmptyState
          icon={FileText}
          title="No recent activity yet"
          description="Your submitted reports, status progression updates, and civic engagements will be recorded here chronologically."
          actionText="Submit New Report"
          actionLink="/reports/new"
        />
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span>Integrated with Article 35 Transparency</span>
        <span className="font-medium text-navy-900">0 events recorded</span>
      </div>
    </div>
  );
}
