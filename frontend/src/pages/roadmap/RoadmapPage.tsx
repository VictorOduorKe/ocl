import React, { useState, useEffect } from 'react';
import { milestoneApi } from '../../services/api';
import { Milestone } from '../../types';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';

export default function RoadmapPage() {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await milestoneApi.getAll();
        if (res.data) setMilestones(res.data);
      } catch (err) {
        console.error('Failed to load roadmap:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <main className="flex-1 page-container py-8 space-y-6">
        <div className="pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gold-50 text-gold-900 border border-gold-300">
              M0 - M16 COMPLETE ROADMAP
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Civic Technology Delivery Roadmap
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            16 progressive milestones establishing sovereign civic infrastructure in Kenya.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 text-sm">Loading roadmap milestones...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {milestones.map((m) => (
              <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-bold text-navy-950 bg-slate-100 px-2 py-0.5 rounded">
                      {m.milestoneCode}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      m.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-gold-50 text-gold-900 border border-gold-200'
                    }`}>
                      {m.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-2">{m.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">{m.description}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Lead: {m.leadAgency}</span>
                  <span className="font-bold text-slate-700">{m.completionPercentage}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
