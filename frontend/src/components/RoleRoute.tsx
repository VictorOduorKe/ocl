import React, { ReactNode } from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home, UserX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getWorkspacePath, getWorkspaceLabel } from '../utils/roleUtils';

interface RoleRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
  requireLiaison?: boolean;
  workspaceTitle?: string;
}

export default function RoleRoute({
  children,
  allowedRoles = [],
  requireLiaison = false,
  workspaceTitle = 'Protected'
}: RoleRouteProps) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-navy-900 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-700">Verifying workspace clearance...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.status === 'suspended') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="max-w-md w-full bg-white border border-red-200 rounded-xl p-6 sm:p-8 text-center shadow-sm">
          <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-200">
            <UserX className="w-8 h-8 text-red-600" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full inline-block mb-2">
            Account Suspended
          </span>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Access Denied</h2>
          <p className="text-sm text-slate-600 mb-6">
            Your account has been deactivated or suspended by system administration.
          </p>
          <button
            onClick={() => window.location.href = '/login'}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 text-white text-sm font-semibold rounded-lg hover:bg-slate-900 transition-colors"
          >
            Log Out
          </button>
        </div>
      </div>
    );
  }

  const roleAllowed = allowedRoles.length === 0 || allowedRoles.includes(user?.role || '');
  const liaisonAllowed = !requireLiaison || Boolean(user?.isCountyLiaison || user?.role === 'County Liaison');

  if (!roleAllowed || !liaisonAllowed) {
    const userWorkspace = getWorkspacePath(user);
    const userWorkspaceLabel = getWorkspaceLabel(user);

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="max-w-lg w-full bg-white border border-slate-300 rounded-2xl p-6 sm:p-8 shadow-sm text-center">
          <div className="w-16 h-16 bg-red-100 text-red-700 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-red-200">
            <ShieldAlert className="w-9 h-9" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-red-700 bg-red-50 border border-red-200 px-3 py-1 rounded-full inline-block mb-3">
            403 Forbidden — Workspace Restricted
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Access to {workspaceTitle} Denied
          </h1>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            Your account role is registered as <strong className="text-slate-900 font-semibold">{user?.role}</strong>.
            This module requires authorization clearances not granted to your current role.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to={userWorkspace}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-950 border-b-2 border-gold-500 shadow-sm"
            >
              <Home className="w-4 h-4" />
              Go to {userWorkspaceLabel}
            </Link>
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-200 border border-slate-300"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to Public Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
