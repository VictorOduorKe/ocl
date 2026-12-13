import React from 'react';

interface StatCardProps {
  title: string;
  count: number | string;
  subtext?: string;
  icon?: any;
  statusColor?: string;
}

export default function StatCard({ title, count = 0, subtext, icon: Icon, statusColor = 'stone' }: StatCardProps) {
  const colorMap: Record<string, string> = {
    stone: 'bg-slate-100 text-slate-700 border-slate-200',
    amber: 'bg-amber-50 text-amber-900 border-amber-200',
    blue: 'bg-sky-50 text-sky-900 border-sky-200',
    green: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    emerald: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    gold: 'bg-gold-50 text-gold-900 border-gold-200',
    navy: 'bg-navy-50 text-navy-900 border-navy-200'
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-colors">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${colorMap[statusColor] || colorMap.stone}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {count}
        </span>
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
          Real DB
        </span>
      </div>
      {subtext && <p className="mt-2 text-xs text-slate-500">{subtext}</p>}
    </div>
  );
}
