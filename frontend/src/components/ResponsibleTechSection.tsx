import React from 'react';
import { Lock, FileCheck, RefreshCw } from 'lucide-react';

export default function ResponsibleTechSection() {
  return (
    <section className="py-16 bg-white border-b border-slate-200">
      <div className="page-container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-navy-50 text-navy-900 rounded-xl border border-navy-200 shrink-0">
              <Lock className="w-6 h-6 text-gold-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Cryptographic Integrity</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every status change, referral, and audit event is sealed in a continuous SHA-256 cryptographic hash chain preventing tampering.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-navy-50 text-navy-900 rounded-xl border border-navy-200 shrink-0">
              <FileCheck className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Human-in-the-Loop AI</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Gemini 2.5 Flash acts strictly as an advisory engine. Final verification badges and public notices require accredited human clearance.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-navy-50 text-navy-900 rounded-xl border border-navy-200 shrink-0">
              <RefreshCw className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Open Civic Standards</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built as sovereign Digital Public Goods with standard REST APIs, open database schemas, and transparent public accountability.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
