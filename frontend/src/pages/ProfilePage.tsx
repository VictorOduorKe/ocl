import React from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { User, Shield, MapPin, Mail, Phone } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
        <div className="pb-4 border-b border-slate-200">
          <h1 className="text-2xl font-black text-slate-900">Citizen Identity Profile</h1>
          <p className="text-xs text-slate-500 mt-0.5">Your sovereign credentials and contact preferences.</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-navy-900 text-gold-400 flex items-center justify-center text-xl font-black border-2 border-gold-500">
              {user?.fullName?.charAt(0) || 'C'}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{user?.fullName}</h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-navy-50 text-navy-900 border border-navy-200">
                {user?.role}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <span className="text-slate-400 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email</span>
              <p className="font-semibold text-slate-800">{user?.email}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <span className="text-slate-400 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> County</span>
              <p className="font-semibold text-slate-800">{user?.county || 'National'}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <span className="text-slate-400 flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Verification Status</span>
              <p className="font-semibold text-emerald-700 capitalize">{user?.identityStatus || 'Unverified'}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <span className="text-slate-400 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Phone</span>
              <p className="font-semibold text-slate-800">{user?.phone || 'Not provided'}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
