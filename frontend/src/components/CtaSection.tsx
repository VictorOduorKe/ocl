import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CtaSection({ onOpenUpcoming }: { onOpenUpcoming?: (details: any) => void }) {
  return (
    <section className="py-16 bg-navy-900 text-white text-center">
      <div className="page-container">
        <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
          Join the Sovereign Civic Intelligence Movement
        </h2>
        <p className="text-sm text-slate-300 mb-8 max-w-xl mx-auto leading-relaxed">
          Become an active civic participant. Report issues in your ward, verify public notices, and track local governance transparently.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 font-bold text-sm rounded-xl hover:bg-gold-400 transition-colors shadow-md"
          >
            Create Citizen Account
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/alerts"
            className="inline-flex items-center gap-2 px-6 py-3 bg-navy-800 text-white font-bold text-sm rounded-xl hover:bg-navy-700 transition-colors border border-navy-700"
          >
            Explore Public Alerts
          </Link>
        </div>
        </div>
      </div>
    </section>
  );
}
