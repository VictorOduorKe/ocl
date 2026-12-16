import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Bell, FileText, LayoutDashboard, Menu, PlusCircle, Settings, UserRound, Vote, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PublicLayout from './PublicLayout';

const navigation = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Reports', to: '/reports/my', icon: FileText },
  { label: 'My Petitions', to: '/my-petitions', icon: Vote },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'My Profile', to: '/profile', icon: UserRound },
  { label: 'Notification Settings', to: '/settings/notifications', icon: Settings }
];

export default function CitizenLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <PublicLayout>
      {user?.role === 'Citizen' && (
        <div className="border-b border-slate-200 bg-white">
          <div className="page-container py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                Citizen Workspace
              </p>
              <button
                type="button"
                onClick={() => setMobileOpen((open) => !open)}
                aria-expanded={mobileOpen}
                aria-controls="citizen-workspace-navigation"
                className="lg:hidden inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                {mobileOpen ? 'Close menu' : 'Workspace menu'}
              </button>
            </div>
            <nav
              id="citizen-workspace-navigation"
              aria-label="Citizen workspace"
              className={`${mobileOpen ? 'flex' : 'hidden'} mt-3 flex-col gap-1 lg:flex lg:flex-row lg:items-center`}
            >
              {navigation.map(({ label, to, icon: Icon }) => {
                const active = to === '/reports/my'
                  ? location.pathname.startsWith('/reports')
                  : location.pathname === to;

                return (
                  <Link
                    key={to}
                    to={to}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
                      active
                        ? 'bg-navy-50 text-navy-950 ring-1 ring-navy-200'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-navy-950'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {label}
                  </Link>
                );
              })}
              <Link
                to="/reports/new"
                className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-bold text-white hover:bg-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 lg:ml-auto lg:mt-0"
              >
                <PlusCircle className="h-4 w-4 text-gold-400" />
                Report an issue
              </Link>
            </nav>
          </div>
        </div>
      )}
      <Outlet />
    </PublicLayout>
  );
}
