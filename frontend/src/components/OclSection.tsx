import React from 'react';
import { Shield } from 'lucide-react';

export default function OclSection() {
  return (
    <section className="py-14 bg-slate-50 border-b border-slate-200">
      <div className="page-container text-center">
        <div className="max-w-3xl mx-auto">
        <div className="w-12 h-12 bg-white rounded-xl shadow-xs border border-slate-200 flex items-center justify-center mx-auto mb-4 text-navy-900">
          <Shield className="w-6 h-6 text-gold-600" />
        </div>
        <h2 className="text-xl font-bold text-navy-950 mb-2">Open Civic AI Lab Mission</h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Open Civic AI Lab develops open-source sovereign civic intelligence systems. We connect grassroots community observations with verifiable institutional sources to promote constitutional accountability, public trust, and civic agency across Kenya.
        </p>
        </div>
      </div>
    </section>
  );
}
