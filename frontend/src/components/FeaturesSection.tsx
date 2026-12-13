import React from 'react';
import { ShieldCheck, AlertTriangle, FileText, Vote, BarChart3, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FeaturesSection({ onOpenUpcoming }: { onOpenUpcoming?: (details: any) => void }) {
  const features = [
    {
      title: 'Incident Reporting & Triage',
      desc: 'Submit verified local infrastructure, corruption, health, or environmental reports with automated SLA tracking.',
      icon: FileText,
      link: '/reports/new',
      badge: 'Active'
    },
    {
      title: 'AI Verification Engine',
      desc: 'Cross-check public information against KNBS, Gazette, and constitutional mandates with Gemini 2.5 Flash.',
      icon: ShieldCheck,
      link: '/verify',
      badge: 'Active'
    },
    {
      title: 'Civic Alerts & Notices',
      desc: 'Targeted county-level notifications for utility downtime, public safety alerts, and weather advisories.',
      icon: AlertTriangle,
      link: '/alerts',
      badge: 'Active'
    },
    {
      title: 'Public Petitions & Hearings',
      desc: 'Sign community petitions, track quorum thresholds, and participate in county budget public hearings.',
      icon: Vote,
      link: '/petitions',
      badge: 'Active'
    },
    {
      title: 'Civic Intelligence & Trends',
      desc: 'Aggregated analytics and spatial cluster detection across all 47 Kenyan counties.',
      icon: BarChart3,
      link: '/insights',
      badge: 'Active'
    },
    {
      title: 'Canonical Truth Sources',
      desc: 'Transparent provenance registry cataloging official institutional documents and Gazette links.',
      icon: Database,
      link: '/sources',
      badge: 'Active'
    }
  ];

  return (
    <section className="py-16 bg-white border-b border-slate-200">
      <div className="page-container">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-gold-600 uppercase tracking-widest bg-gold-50 px-3 py-1 rounded-full border border-gold-200">
            Platform Capabilities
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-3">
            Civic Technology Designed for Kenya
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Structured public participation aligned with Kenya Constitution Articles 35 (Access to Information) and 119 (Right to Petition).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <Link
                key={idx}
                to={f.link}
                className="p-6 bg-slate-50 border border-slate-200 rounded-2xl hover:border-navy-400 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {f.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-navy-900 transition-colors">
                  {f.title}
                </h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {f.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
