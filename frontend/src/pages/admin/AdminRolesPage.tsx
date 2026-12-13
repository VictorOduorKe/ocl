import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  KeyRound,
  Lock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminRolesPage() {
  const [selectedRole, setSelectedRole] = useState('Admin');

  const roles = [
    {
      id: 'Admin',
      name: 'System Administrator',
      badge: 'bg-purple-100 text-purple-800 border-purple-200',
      description: 'Full nationwide administrative authority over users, security policies, API keys, webhooks, audit trails, and system governance.',
      workspace: '/admin',
      scope: 'Global System',
      permissions: [
        'User Management (View, Create, Suspend, Reactivate)',
        'Role Assignment & Demotion Safeguards',
        'Staff Invitations & Onboarding',
        'Identity Verification Final Review',
        'Immutable Cryptographic Audit Trail',
        'Compliance Reports Export (CSV / JSON)',
        'Security Intrusion Event Monitoring & Resolution',
        'Category Schema Definition & Archival',
        'API Key Generation, Rotation & Revocation',
        'Webhook Management & HMAC Signature Control',
        'Platform Security Policies & Limits',
        'Milestone Roadmap & Human Approval Gates'
      ]
    },
    {
      id: 'Moderator',
      name: 'Content Moderator',
      badge: 'bg-blue-100 text-blue-800 border-blue-200',
      description: 'Operational review of submitted incident reports, citizen petitions, legislative feedback, and sensitive cases.',
      workspace: '/moderator',
      scope: 'Operational Moderation',
      permissions: [
        'Moderation Queue Triage',
        'Report Status Updating & Severity Assessment',
        'Sensitive & Critical Case Management',
        'Petition Content Moderation & Approval',
        'Citizen Legislative Feedback Review',
        'Internal Case Investigation Notes',
        'Public Updates Publishing'
      ]
    },
    {
      id: 'Analyst',
      name: 'Civic Data Analyst',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      description: 'Data intelligence, time-series trend analysis, geographic hotspots, and verified compliance statistics.',
      workspace: '/analyst',
      scope: 'Analytical Intelligence',
      permissions: [
        'Civic Insights & Category Velocity',
        'Geographic & Ward Pattern Analysis',
        'Time-Series Civic Trend Reporting',
        'Public Participation Metrics',
        'Authorized Data Exports (CSV / JSON)',
        'Read-Only Audit Trail Inspection'
      ]
    },
    {
      id: 'CountyLiaison',
      name: 'County Liaison Officer',
      badge: 'bg-amber-100 text-amber-800 border-amber-200',
      description: 'Designated county representative responsible for managing public hearings, county-scoped reports, and localized civic initiatives.',
      workspace: '/county-liaison',
      scope: 'Assigned County Jurisdiction Only',
      permissions: [
        'County-Scoped Incident Surveillance',
        'County Public Hearing Scheduling & Venue Management',
        'County Petition Monitoring',
        'Local Stakeholder Coordination',
        'County Civic Activity History'
      ]
    },
    {
      id: 'Citizen',
      name: 'Civic Citizen',
      badge: 'bg-stone-100 text-stone-800 border-stone-200',
      description: 'Public participant reporting incidents, signing petitions, engaging in public hearings, and providing legislative feedback.',
      workspace: '/dashboard',
      scope: 'Personal & Public Participation',
      permissions: [
        'Submit Incident Reports with Multimedia',
        'Track Personal Report Status History',
        'Draft & Sign Civic Petitions',
        'RSVP to County Public Budget Hearings',
        'Submit Legislative Policy Feedback',
        'Subscribe to Real-Time Alerts by County',
        'Identity Verification Submission'
      ]
    }
  ];

  const activeRoleData = roles.find((r) => r.id === selectedRole) || roles[0];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
              Roles & Permissions Architecture
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
              Role Separation
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Authoritative definition of platform roles, discrete permissions, operational workspaces, and access barriers.
          </p>
        </div>

        <Link
          to="/admin/users"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-navy-900 text-white text-xs font-semibold rounded-lg hover:bg-navy-950 transition-colors border-b-2 border-gold-500 shadow-xs self-start sm:self-auto"
        >
          <Users className="w-3.5 h-3.5 text-gold-400" />
          <span>Manage Users & Assignments</span>
        </Link>
      </div>

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {roles.map((r) => {
          const isSelected = r.id === selectedRole;
          return (
            <button
              key={r.id}
              onClick={() => setSelectedRole(r.id)}
              className={`p-3 text-left rounded-lg border transition-all ${
                isSelected
                  ? 'bg-white border-navy-900 ring-2 ring-navy-900/10 shadow-xs'
                  : 'bg-stone-50 border-stone-200 hover:bg-white text-stone-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${r.badge}`}>
                  {r.id}
                </span>
              </div>
              <p className="text-xs font-semibold text-navy-950 truncate">{r.name}</p>
              <p className="text-[10px] text-stone-500 truncate mt-0.5">{r.scope}</p>
            </button>
          );
        })}
      </div>

      {/* Active Role Dossier Card */}
      <div className="bg-white border border-stone-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-navy-950">{activeRoleData.name}</h2>
              <span className={`text-xs font-bold px-2 py-0.5 rounded border ${activeRoleData.badge}`}>
                {activeRoleData.id}
              </span>
            </div>
            <p className="text-xs text-stone-600 mt-1 max-w-2xl leading-relaxed">
              {activeRoleData.description}
            </p>
          </div>

          <div className="bg-stone-50 border border-stone-200 rounded-lg p-3 text-xs shrink-0">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
              Dedicated Workspace Route
            </span>
            <code className="text-navy-900 font-mono font-bold text-xs mt-0.5 block">
              {activeRoleData.workspace}/*
            </code>
          </div>
        </div>

        {/* Permissions Breakdown */}
        <div>
          <h3 className="text-xs font-bold text-navy-950 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-gold-600" />
            <span>Authorized Capabilities & Permissions</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {activeRoleData.permissions.map((perm, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 p-2.5 rounded-lg bg-stone-50 border border-stone-200/80 text-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-stone-800 font-medium leading-snug">{perm}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Security & Access Boundaries Alert */}
        <div className="bg-stone-50 border border-stone-200 rounded-lg p-4 text-xs text-stone-600 flex items-start gap-3">
          <Lock className="w-4 h-4 text-navy-800 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-navy-900 block">Server-Side Boundary Enforcement</span>
            <p>
              In accordance with Section 11 of the Role Architecture, these capabilities are enforced authoritative on the backend. Lower-privileged roles attempting direct URL access or direct API requests to unauthorized endpoints are blocked with <strong>403 Forbidden</strong> and logged to the cryptographic audit trail.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
