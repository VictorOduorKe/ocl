import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { trustApi } from '../services/api';
import { Database, ExternalLink, ShieldCheck } from 'lucide-react';

export default function SourcesPage() {
  const [sources, setSources] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const res = await trustApi.getSources();
        if (res.data) setSources(res.data);
      } catch (err) {
        console.error('Failed to load sources:', err);
      }
    }
    load();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <main className="flex-1 page-container py-8 space-y-6">
        <div className="pb-4 border-b border-slate-200">
          <h1 className="text-2xl font-black text-slate-900">Canonical Sources & Provenance Registry</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Transparent catalog of institutional data feeds, gazettes, and constitutional documents.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sources.map((s) => (
            <div key={s.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy-950">{s.sourceName}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {s.trustTier || 'Tier 1'}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{s.description}</p>
              {s.sourceUrl && (
                <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-navy-900 hover:underline inline-flex items-center gap-1">
                  Access Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
