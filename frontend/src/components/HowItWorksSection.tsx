import React from 'react';
import { Send, Eye, ShieldCheck, CheckCircle } from 'lucide-react';

export default function HowItWorksSection() {
  const steps = [
    { step: '01', title: 'Submit Incident or Claim', desc: 'Citizens submit local concerns with GPS coordinates and multimedia evidence.', icon: Send },
    { step: '02', title: 'AI & Multi-Source Triage', desc: 'System conducts semantic classification and checks against official datasets.', icon: Eye },
    { step: '03', title: 'County Liaison Verification', desc: 'Designated county liaisons inspect and assign actionable civic cases.', icon: ShieldCheck },
    { step: '04', title: 'Resolution & Audit Chain', desc: 'Actions recorded in an immutable SHA-256 hashed ledger with public tracking.', icon: CheckCircle },
  ];

  return (
    <section className="py-16 bg-slate-50 border-b border-slate-200">
      <div className="page-container">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
            How CivicWatch Works
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            A transparent four-stage pipeline from community voice to public resolution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 relative shadow-xs">
                <span className="text-3xl font-black text-slate-200 absolute top-4 right-4">
                  {s.step}
                </span>
                <div className="w-10 h-10 rounded-xl bg-gold-50 text-gold-600 flex items-center justify-center mb-4 border border-gold-200">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">{s.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
