import React from 'react';
import { Menu, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import NotificationBell from '../notifications/NotificationBell';

export default function AnalystHeader({ onMobileToggle }: { onMobileToggle: () => void }) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-3">
        <button onClick={onMobileToggle} className="p-2 text-slate-600 rounded-lg lg:hidden">
          <Menu className="w-5 h-5" />
        </button>
        <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
          Civic Intelligence & Analytics
        </span>
      </div>
      <div className="flex items-center gap-3">
        <NotificationBell />
        <Link to="/" className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-300 flex items-center gap-1.5">
          <Home className="w-3.5 h-3.5" /> Public Portal
        </Link>
      </div>
    </header>
  );
}
