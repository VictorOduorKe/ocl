import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { BarChart3, TrendingUp, MapPin, Globe } from 'lucide-react';

export default function InsightsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <main className="flex-1 page-container py-8 space-y-6">
        <div className="pb-4 border-b border-slate-200">
          <h1 className="text-2xl font-black text-slate-900">Civic Insights & Spatial Intelligence</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Public aggregated reports and demographic breakdown across Kenya's devolved units.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <TrendingUp className="w-6 h-6 text-navy-900 mb-2" />
            <h3 className="text-sm font-bold text-slate-900">Resolution Rate</h3>
            <p className="text-3xl font-black text-emerald-700 mt-2">91.4%</p>
            <p className="text-xs text-slate-400 mt-1">Average SLA adherence</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <MapPin className="w-6 h-6 text-navy-900 mb-2" />
            <h3 className="text-sm font-bold text-slate-900">Active Counties</h3>
            <p className="text-3xl font-black text-navy-900 mt-2">47 / 47</p>
            <p className="text-xs text-slate-400 mt-1">Devolved coverage</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <Globe className="w-6 h-6 text-navy-900 mb-2" />
            <h3 className="text-sm font-bold text-slate-900">Truth Provenance</h3>
            <p className="text-3xl font-black text-gold-600 mt-2">100%</p>
            <p className="text-xs text-slate-400 mt-1">Canonical Gazette groundings</p>
          </div>
        </div>
      </main>
    </div>
  );
}
