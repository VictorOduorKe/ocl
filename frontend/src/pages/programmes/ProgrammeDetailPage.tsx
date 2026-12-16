import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowLeft,
  Calendar,
  Users,
  Mail,
  MapPin,
  CheckCircle2,
  Layers,
  AlertCircle
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { api } from '../../services/api';
import { Programme } from '../../types';
import { useSeoPageData } from '../../seo/SeoContext';
import SeoPageContent from '../../seo/SeoPageContent';

export default function ProgrammeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: initialProgramme, setData: setSeoProgramme } = useSeoPageData<Programme>('programme');
  const matchingInitialProgramme = initialProgramme?.slug === slug ? initialProgramme : null;
  const [programme, setProgramme] = useState<Programme | null>(matchingInitialProgramme);
  const [loading, setLoading] = useState(!matchingInitialProgramme);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProgramme() {
      if (!slug) return;
      try {
        setLoading(true);
        const resp = await api.getProgramme(slug);
        if (resp.success && resp.data) {
          setProgramme(resp.data);
          setSeoProgramme(resp.data);
        } else {
          setError('Programme not found.');
        }
      } catch (e: any) {
        setError(e.message || 'Failed to load programme.');
      } finally {
        setLoading(false);
      }
    }
    fetchProgramme();
  }, [slug]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-navy-900 selection:text-white">

      <main className="flex-1 py-12 lg:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-6">
            <Link to="/" className="hover:text-navy-900 transition-colors">Home</Link>
            <span>/</span>
            <Link to="/programmes" className="hover:text-navy-900 transition-colors">Programmes</Link>
            <span>/</span>
            <span className="text-navy-900 truncate max-w-xs">{programme?.title || slug}</span>
          </div>

          {loading ? (
            <div className="bg-white rounded-3xl p-10 border border-slate-200 animate-pulse space-y-6">
              <div className="h-10 bg-slate-200 rounded w-1/2"></div>
              <div className="h-24 bg-slate-100 rounded"></div>
              <div className="h-48 bg-slate-100 rounded"></div>
            </div>
          ) : error || !programme ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-slate-900 mb-2">Programme Not Found</h2>
              <p className="text-sm text-slate-600 mb-6">{error || 'The requested programme could not be found.'}</p>
              <Link
                to="/programmes"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy-900 text-white rounded-xl text-xs font-bold"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Programmes
              </Link>
            </div>
          ) : (
            <article className="space-y-8">
              {/* Header Box */}
              <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm">
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-100 text-emerald-800">
                    {programme.status}
                  </span>
                  {programme.is_featured && (
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-gold-100 text-gold-900 border border-gold-300">
                      Featured Initiative
                    </span>
                  )}
                  {programme.coverage_area && (
                    <span className="text-xs font-medium px-2.5 py-1 rounded bg-slate-100 text-slate-700 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      {programme.coverage_area}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-navy-950 tracking-tight mb-4">
                  {programme.title}
                </h1>

                {programme.summary && (
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
                    {programme.summary}
                  </p>
                )}
              </div>

              <SeoPageContent pageKey="programme_detail" />

              {/* Thematic & Focus Areas Association */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-gold-600" />
                    Associated Thematic Areas
                  </h3>
                  <div className="space-y-2">
                    {programme.thematic_areas?.map((t) => (
                      <Link
                        key={t.id}
                        to={`/thematic-areas/${t.slug}`}
                        className="block p-3 rounded-xl bg-navy-50/70 hover:bg-navy-100/70 transition-colors border border-navy-100 text-xs font-bold text-navy-950"
                      >
                        {t.name} &rarr;
                      </Link>
                    ))}
                    {(!programme.thematic_areas || programme.thematic_areas.length === 0) && (
                      <p className="text-xs text-slate-500">National Cross-Cutting Initiative</p>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Target Areas of Focus
                  </h3>
                  <div className="space-y-2">
                    {programme.focus_areas?.map((f) => (
                      <div
                        key={f.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                      >
                        <span className="font-bold">{f.name}</span>
                        <p className="text-[11px] text-slate-500 mt-0.5">{f.description}</p>
                      </div>
                    ))}
                    {(!programme.focus_areas || programme.focus_areas.length === 0) && (
                      <p className="text-xs text-slate-500">General Public Focus</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Description Body */}
              {programme.description && (
                <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-xs prose max-w-none text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                  <h2 className="text-xl font-bold text-navy-950 mb-4 not-prose">
                    Programme Description & Objectives
                  </h2>
                  {programme.description}
                </div>
              )}

              {/* Metadata & Contact */}
              <div className="bg-slate-100 rounded-2xl p-6 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
                {programme.lead_person_or_team && (
                  <div>
                    <span className="font-bold text-slate-800 block">Lead Unit:</span>
                    <span>{programme.lead_person_or_team}</span>
                  </div>
                )}
                {programme.target_audience && (
                  <div>
                    <span className="font-bold text-slate-800 block">Target Audience:</span>
                    <span>{programme.target_audience}</span>
                  </div>
                )}
                {programme.contact_email && (
                  <div>
                    <span className="font-bold text-slate-800 block">Contact:</span>
                    <a href={`mailto:${programme.contact_email}`} className="text-navy-900 underline">
                      {programme.contact_email}
                    </a>
                  </div>
                )}
              </div>
            </article>
          )}
        </div>
      </main>

    </div>
  );
}

