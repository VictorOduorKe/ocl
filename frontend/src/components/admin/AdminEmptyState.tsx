import React from 'react';
import { BarChart3 } from 'lucide-react';

interface AdminEmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
}

export default function AdminEmptyState({
  title = 'No Data',
  description = 'No metrics found for this query.',
  actionText,
  onAction
}: AdminEmptyStateProps) {
  return (
    <div className="h-48 flex flex-col items-center justify-center p-6 text-center text-slate-400">
      <BarChart3 className="w-8 h-8 mb-2 stroke-1 text-slate-300" />
      <p className="text-xs font-semibold text-slate-600">{title}</p>
      <p className="text-[11px] text-slate-400 mt-0.5">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-3 px-3 py-1 text-xs font-semibold text-gold-600 hover:text-gold-700 border border-gold-300 rounded hover:bg-gold-50 transition-colors"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
