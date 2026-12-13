import React from 'react';

interface AdminStatCardProps {
  colorScheme?: string;
  title: string;
  value: number | string;
  subtext?: string;
  icon?: any;
}

export default function AdminStatCard({ title, value, subtext, icon: Icon }: AdminStatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</span>
        {Icon && (
          <div className="p-2 rounded-lg bg-navy-50 text-navy-900 border border-navy-200">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <div className="mt-3">
        <span className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</span>
      </div>
      {subtext && <p className="mt-2 text-xs text-slate-500">{subtext}</p>}
    </div>
  );
}
