import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface QuickActionCardProps {
  title: string;
  description: string;
  to?: string;
  onClick?: () => void;
  icon?: any;
  badge?: string;
}

export default function QuickActionCard({ title, description, to, onClick, icon: Icon, badge }: QuickActionCardProps) {
  const content = (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-navy-400 hover:shadow-sm transition-all group cursor-pointer flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-3">
          {Icon && (
            <div className="w-10 h-10 rounded-lg bg-navy-50 text-navy-900 border border-navy-200 flex items-center justify-center group-hover:bg-navy-900 group-hover:text-white transition-colors">
              <Icon className="w-5 h-5" />
            </div>
          )}
          {badge && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gold-100 text-gold-900 border border-gold-300">
              {badge}
            </span>
          )}
        </div>
        <h3 className="text-sm font-bold text-slate-900 group-hover:text-navy-900 transition-colors">
          {title}
        </h3>
        <p className="mt-1 text-xs text-slate-500 leading-relaxed">
          {description}
        </p>
      </div>
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center text-xs font-semibold text-navy-900 group-hover:text-navy-950">
        <span>Proceed</span>
        <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
      </div>
    </div>
  );

  if (to) {
    return <Link to={to} className="block h-full">{content}</Link>;
  }

  return <div onClick={onClick} className="h-full">{content}</div>;
}
