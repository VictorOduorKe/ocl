import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { trustApi } from '../services/api';
import { Database, ExternalLink, ShieldCheck } from 'lucide-react';
import { useSeoPageData } from '../seo/SeoContext';
import SeoPageContent from '../seo/SeoPageContent';

interface PublicSource {
  id: number | string;
  sourceName: string;
  description?: string | null;
  sourceUrl?: string | null;
  trustTier?: string | null;
}

function normalizeSources(value: unknown[]): PublicSource[] {
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const source = item as Record<string, unknown>;
    const name = source.sourceName ?? source.name;
    if (typeof name !== 'string') return [];
    const trustScore = source.trust_score ?? source.trustScore;
    return [{
      id: typeof source.id === 'number' || typeof source.id === 'string' ? source.id : name,
      sourceName: name,
      description: typeof source.description === 'string' ? source.description : null,
      sourceUrl: typeof source.sourceUrl === 'string'
        ? source.sourceUrl
        : typeof source.website === 'string' ? source.website : null,
      trustTier: typeof source.trustTier === 'string'
        ? source.trustTier
        : typeof trustScore === 'number' ? `Tier ${trustScore}` : null,
    }];
  });
}

export default function SourcesPage() {
  const { data: initialSources } = useSeoPageData<PublicSource[]>('sources');
  const [sources, setSources] = useState<PublicSource[]>(initialSources ?? []);

  useEffect(() => {
    async function load() {
      try {
        const res = await trustApi.getSources();
        if (Array.isArray(res.data)) setSources(normalizeSources(res.data));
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

        <SeoPageContent pageKey="sources" />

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
