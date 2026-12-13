import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';

export default function CivicInfoCard({ title, content, icon: Icon = Info }: { title: string; content: string; icon?: any }) {
  return (
    <div className="bg-navy-900 text-white rounded-xl p-5 shadow-xs border border-navy-800">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-navy-800 rounded-lg border border-gold-500/40 text-gold-400 shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white mb-1">{title}</h4>
          <p className="text-xs text-slate-300 leading-relaxed">{content}</p>
        </div>
      </div>
    </div>
  );
}
