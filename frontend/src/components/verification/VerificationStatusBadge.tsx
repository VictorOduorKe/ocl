import React from 'react';
import { ShieldCheck, AlertCircle, HelpCircle, XCircle } from 'lucide-react';

export default function VerificationStatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; text: string; icon: any; label: string }> = {
    EVIDENCE_SUPPORTS_CLAIM: { bg: 'bg-emerald-100 border-emerald-300', text: 'text-emerald-900', icon: ShieldCheck, label: 'Evidence Supports Claim' },
    EVIDENCE_CONFLICTS_WITH_CLAIM: { bg: 'bg-red-100 border-red-300', text: 'text-red-900', icon: XCircle, label: 'Evidence Conflicts' },
    INSUFFICIENT_EVIDENCE: { bg: 'bg-amber-100 border-amber-300', text: 'text-amber-900', icon: AlertCircle, label: 'Insufficient Evidence' },
    MISSING_CONTEXT: { bg: 'bg-purple-100 border-purple-300', text: 'text-purple-900', icon: AlertCircle, label: 'Missing Context' },
    REQUIRES_VERIFICATION: { bg: 'bg-sky-100 border-sky-300', text: 'text-sky-900', icon: HelpCircle, label: 'Requires Verification' },
    VERIFIED: { bg: 'bg-emerald-100 border-emerald-300', text: 'text-emerald-900', icon: ShieldCheck, label: 'Verified True' },
    FALSE: { bg: 'bg-red-100 border-red-300', text: 'text-red-900', icon: XCircle, label: 'Verified False' },
    UNSUBSTANTIATED: { bg: 'bg-amber-100 border-amber-300', text: 'text-amber-900', icon: AlertCircle, label: 'Unsubstantiated' },
    DISPUTED: { bg: 'bg-purple-100 border-purple-300', text: 'text-purple-900', icon: AlertCircle, label: 'Disputed' },
    PENDING: { bg: 'bg-slate-100 border-slate-300', text: 'text-slate-800', icon: HelpCircle, label: 'Analysis Pending' },
  };

  const item = map[status] || map.REQUIRES_VERIFICATION;
  const Icon = item.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${item.bg} ${item.text}`}>
      <Icon className="w-3.5 h-3.5" />
      {item.label}
    </span>
  );
}
