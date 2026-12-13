import React from 'react';
import { X, Sparkles } from 'lucide-react';

interface ComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
  feature?: any;
}

export default function ComingSoonModal({ isOpen, onClose, feature }: ComingSoonModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gold-500" />
            <h3 className="text-sm font-bold text-slate-900">{feature?.title || 'Planned Feature'}</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="py-4 space-y-2">
          <p className="text-xs text-slate-600 leading-relaxed">
            {feature?.description || 'This capability is staged on the CivicWatch Kenya roadmap.'}
          </p>
          {feature?.milestone && (
            <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded bg-gold-50 text-gold-900 border border-gold-300">
              {feature.milestone}
            </span>
          )}
        </div>
        <div className="pt-3 border-t border-slate-100 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}
