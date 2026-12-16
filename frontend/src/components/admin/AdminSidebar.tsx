import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  AlertTriangle,
  Users,
  ShieldCheck,
  BarChart3,
  Radio,
  Vote,
  FileSpreadsheet,
  Settings,
  ShieldAlert,
  LogOut,
  X,
  Milestone,
  Layers,
  CheckCircle2,
  Sparkles,
  Building2,
  Share2,
  Mail,
  Send,
  Activity,
  Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/logo.jpg';

interface AdminSidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
  onFeaturePreview?: (feature: any) => void;
}

export default function AdminSidebar({
  mobileOpen,
  onMobileClose
}: AdminSidebarProps) {
  const location = useLocation();
  const { user, logout } = useAuth();

  const navGroups = [
    {
      group: 'Overview',
      items: [
        { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
        { name: 'Roadmap & Milestones', path: '/admin/roadmap', icon: Milestone },
      ]
    },
    {
      group: 'Organisational Mandate',
      items: [
        { name: 'Thematic Areas', path: '/admin/thematic-areas', icon: Layers },
        { name: 'Areas of Focus', path: '/admin/focus-areas', icon: CheckCircle2 },
        { name: 'Programmes', path: '/admin/programmes', icon: Sparkles },
      ]
    },
    {
      group: 'Administration',
      items: [
        { name: 'User Management', path: '/admin/users', icon: Users },
        { name: 'Role Assignment', path: '/admin/roles', icon: Settings },
      ]
    },
    {
      group: 'Engagement & Comms',
      items: [
        { name: 'Organisation Info', path: '/admin/organisation/settings', icon: Building2 },
        { name: 'SEO & AEO Settings', path: '/admin/seo', icon: Search },
        { name: 'Social Media', path: '/admin/social-media', icon: Share2 },
        { name: 'Citizen Enquiries', path: '/admin/enquiries', icon: Mail },
        { name: 'Email Subscribers', path: '/admin/subscribers', icon: Send },
      ]
    },
    {
      group: 'Incident Triage',
      items: [
        { name: 'All Incidents', path: '/admin/incidents', icon: AlertTriangle },
      ]
    },
    {
      group: 'Civic Systems',
      items: [
        { name: 'Civic Alerts', path: '/admin/alerts', icon: Radio },
        { name: 'Fact Verification', path: '/admin/verification', icon: ShieldCheck },
        { name: 'Civic Analytics', path: '/admin/analytics', icon: BarChart3 },
        { name: 'System Health', path: '/admin/system-health', icon: Activity },
        { name: 'Public Petitions', path: '/admin/participation', icon: Vote },
        { name: 'Immutable Audit', path: '/admin/audit', icon: FileSpreadsheet },
        { name: 'Security Monitor', path: '/admin/security', icon: ShieldAlert },
        { name: 'Policy Governance', path: '/admin/governance', icon: Settings },
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-navy-950 text-slate-300 flex flex-col border-r border-navy-800 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-navy-800 bg-navy-900/50">
          <Link to="/admin" className="flex items-center gap-2.5">
            <img src={logo} alt="Logo" className="w-8 h-8 rounded-lg object-contain bg-white p-0.5" />
            <div className="flex flex-col">
              <span className="text-sm font-extrabold text-white tracking-tight">CivicWatch AI</span>
              <span className="text-[10px] font-semibold text-gold-400">ADMIN GOVERNANCE</span>
            </div>
          </Link>
          <button
            onClick={onMobileClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto p-3 space-y-5">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                {group.group}
              </div>
              {group.items.map((item, iIdx) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={iIdx}
                    to={item.path}
                    onClick={onMobileClose}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-navy-800 text-white border-l-2 border-gold-500 shadow-xs'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-navy-900/60'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-gold-400' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer User Info & Logout */}
        <div className="p-3 border-t border-navy-800 bg-navy-900/30 flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            <div className="w-7 h-7 rounded-full bg-navy-800 border border-gold-500/50 flex items-center justify-center text-xs font-bold text-gold-400 shrink-0">
              {user?.fullName?.charAt(0) || 'A'}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-white truncate">{user?.fullName}</p>
              <p className="text-[10px] text-slate-400">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={() => logout()}
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-navy-800 rounded-lg transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </>
  );
}
