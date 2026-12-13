import React from 'react';
import { CheckCircle2, ArrowRight, PlusCircle, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ReportSuccessProps {
  reportResult: any;
  onReset: () => void;
}

export default function ReportSuccess({ reportResult, onReset }: ReportSuccessProps) {
  const referenceCode = reportResult?.referenceCode || reportResult?.data?.referenceCode || 'CWK-REPORT';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 text-center shadow-sm">
      <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full inline-block mb-3">
        Submission Successful
      </span>

      <h2 className="text-2xl font-black text-slate-900 mb-2">
        Incident Report Submitted
      </h2>
      <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mb-6 leading-relaxed">
        Your report has been logged and queued for county liaison review and AI verification.
      </p>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-w-sm mx-auto mb-8">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
          Tracking Reference Code
        </p>
        <p className="text-xl font-mono font-bold text-navy-950 tracking-wide select-all">
          {referenceCode}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to="/reports/my"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-navy-900 text-white text-xs font-bold rounded-xl hover:bg-navy-950 transition-colors border-b-2 border-gold-500 shadow-sm"
        >
          View My Reports
          <ArrowRight className="w-4 h-4" />
        </Link>
        <button
          onClick={onReset}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition-colors border border-slate-300"
        >
          <PlusCircle className="w-4 h-4" />
          Submit Another Report
        </button>
      </div>
    </div>
  );
}
