import React from 'react';
import { Menu, Home, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../notifications/NotificationBell';

interface AdminHeaderProps {
  onMobileToggle: () => void;
  onFeaturePreview?: (feature: any) => void;
}

export default function AdminHeader({ onMobileToggle }: AdminHeaderProps) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileToggle}
          className="p-2 text-slate-600 hover:text-slate-900 rounded-lg lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy-50 text-navy-900 border border-navy-200">
            Sovereign Admin Gateway
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">
            • SHA-256 Chained Integrity
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <NotificationBell />
        <Link
          to="/"
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-navy-950 hover:bg-slate-100 rounded-lg border border-slate-300 flex items-center gap-1.5 transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          Public Portal
        </Link>
      </div>
    </header>
  );
}
