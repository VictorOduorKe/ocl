import React from 'react';
import { ShieldAlert } from 'lucide-react';

export default function VerificationDisclaimer() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-start gap-3">
      <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <p className="font-bold">Human-in-the-Loop Sovereign AI Disclaimer</p>
        <p className="text-amber-800 leading-relaxed">
          CivicWatch AI verification models (powered by Google Gemini 2.5 Flash) provide probabilistic analysis based on canonical official sources (KNBS, Gazette, KeNHA, EACC). AI ratings are advisory tools supporting human analysts and do not replace official judicial determinations.
        </p>
      </div>
    </div>
  );
}
