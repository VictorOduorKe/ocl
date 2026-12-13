import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Vote, Calendar, Scale } from 'lucide-react';

const PARTICIPATION_TABS = [
  {
    label: 'Civic Petitions',
    to: '/participate/petitions',
    icon: Vote,
    match: (path: string) =>
      path.startsWith('/participate/petitions') || path.startsWith('/petitions'),
  },
  {
    label: 'Budget Hearings',
    to: '/participate/hearings',
    icon: Calendar,
    match: (path: string) =>
      path.startsWith('/participate/hearings') || path.startsWith('/hearings'),
  },
  {
    label: 'Legislative Memoranda',
    to: '/participate/legislative',
    icon: Scale,
    match: (path: string) =>
      path.startsWith('/participate/legislative') || path.startsWith('/legislative'),
  },
];

/**
 * Contextual sub-navigation connecting Public Participation channels (Petitions, Hearings, Legislation).
 */
export default function ParticipationSubNav() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Public Participation channels"
      className="bg-white border border-slate-200 rounded-xl p-1.5 shadow-2xs flex flex-wrap sm:inline-flex items-center gap-1"
    >
      {PARTICIPATION_TABS.map((tab) => {
        const Icon = tab.icon;
        const active = tab.match(pathname);
        return (
          <Link
            key={tab.to}
            to={tab.to}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
              active
                ? 'bg-navy-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-navy-950 hover:bg-slate-50'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-gold-400' : 'text-slate-500'}`} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
