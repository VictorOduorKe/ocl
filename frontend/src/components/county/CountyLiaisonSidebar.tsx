import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Vote, Calendar, Clock, LogOut, X, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/logo.jpg';

export default function CountyLiaisonSidebar({ mobileOpen, onMobileClose }: { mobileOpen: boolean; onMobileClose: () => void }) {
  const location = useLocation();
  const { user, logout } = useAuth();

  const links = [
    { name: 'Dashboard', path: '/county-liaison', icon: LayoutDashboard },
    { name: 'County Incidents', path: '/county-liaison/reports', icon: FileText },
    { name: 'Local Petitions', path: '/county-liaison/petitions', icon: Vote },
    { name: 'Budget Hearings', path: '/county-liaison/hearings', icon: Calendar },
    { name: 'Liaison Activities', path: '/county-liaison/activities', icon: Clock },
  ];

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={onMobileClose} />
      )}
      <aside className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-navy-950 text-slate-300 flex flex-col border-r border-navy-800 transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-navy-800">
          <Link to="/county-liaison" className="flex items-center gap-2.5">
            <img src={logo} alt="Logo" className="w-8 h-8 rounded-lg object-contain bg-white p-0.5" />
            <div className="flex flex-col">
              <span className="text-sm font-extrabold text-white">CivicWatch AI</span>
              <span className="text-[10px] font-semibold text-gold-400">COUNTY LIAISON</span>
            </div>
          </Link>
          <button onClick={onMobileClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg lg:hidden">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-3 bg-navy-900/60 border-b border-navy-800 flex items-center gap-2 text-xs text-gold-300 font-semibold">
          <MapPin className="w-4 h-4 text-gold-400" />
          <span>Assigned: {user?.assignedCounty || user?.county || 'National Liaison'}</span>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {links.map((link, idx) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={idx}
                to={link.path}
                onClick={onMobileClose}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isActive ? 'bg-navy-800 text-white border-l-2 border-gold-500 shadow-xs' : 'text-slate-400 hover:text-slate-100 hover:bg-navy-900/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-gold-400' : 'text-slate-400'}`} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </div>
        <div className="p-3 border-t border-navy-800 flex items-center justify-between">
          <div className="truncate">
            <p className="text-xs font-semibold text-white truncate">{user?.fullName}</p>
            <p className="text-[10px] text-slate-400">{user?.role}</p>
          </div>
          <button onClick={() => logout()} className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </>
  );
}
