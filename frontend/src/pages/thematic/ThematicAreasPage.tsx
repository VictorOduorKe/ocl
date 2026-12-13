import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ShieldCheck, Landmark, Layers, ArrowRight, CheckCircle, ExternalLink, Sparkles } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { api } from '../../services/api';
import { ThematicArea } from '../../types';

export default function ThematicAreasPage() {
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAreas() {
      try {
        const response = await api.getThematicAreas();
        if (response.success && response.data) {
          setThematicAreas(response.data);
        } else {
          setError('Unable to load thematic areas.');
        }
      } catch (err: any) {
        setError(err.message || 'An error occurred while fetching thematic areas.');
      } finally {
        setLoading(false);
      }
    }
    fetchAreas();
  }, []);

  const iconMap: Record<string, React.ElementType> = {
    Cpu,
    ShieldCheck,
    Landmark
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-navy-900 selection:text-white">

      <main className="flex-1 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb & Header */}
          <div className="mb-12">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-3">
              <Link to="/" className="hover:text-navy-900 transition-colors">Home</Link>
              <span>/</span>
              <span className="text-navy-900">Thematic Areas</span>
            </div>

            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-100 text-gold-900 border border-gold-300 text-xs font-bold uppercase tracking-wider mb-3">
                <Layers className="w-3.5 h-3.5 text-gold-700" />
                Constitutional & Organisational Mandate
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-950 tracking-tight leading-tight">
                Article 4: Thematic Areas & Programmes
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
                Open Civic AI Lab operates within three principal thematic areas, encompassing seventeen areas of focus. Each domain establishes clear responsibilities for community empowerment, systemic accountability, and digital public goods.
              </p>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mb-8">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="space-y-12">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white rounded-3xl p-8 border border-slate-200 animate-pulse">
                  <div className="h-8 bg-slate-200 rounded w-1/3 mb-4"></div>
                  <div className="h-20 bg-slate-100 rounded mb-6"></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((m) => (
                      <div key={m} className="h-24 bg-slate-100 rounded-xl"></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-14">
              {thematicAreas.map((area, idx) => {
                const IconComponent = (area.icon && iconMap[area.icon]) ? iconMap[area.icon] : Cpu;
                return (
                  <article
                    key={area.id}
                    className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
                  >
                    {/* Header Banner */}
                    <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 text-white p-8 sm:p-10 border-b border-navy-800">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-gold-400 shrink-0">
                            <IconComponent className="w-8 h-8" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs font-bold text-gold-400 uppercase tracking-widest">
                                Article 4.{idx + 1}
                              </span>
                              <span className="text-slate-400">•</span>
                              <span className="text-xs text-slate-300">
                                {area.focus_areas?.length || 0} Areas of Focus
                              </span>
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                              {area.name}
                            </h2>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Link
                            to={`/thematic-areas/${area.slug}`}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs sm:text-sm font-bold transition-colors shadow-sm"
                          >
                            Explore Full Mandate
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>

                      {/* Official Unabridged Definition */}
                      <div className="mt-6 pt-6 border-t border-white/10">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gold-400 mb-2">
                          Authoritative Definition
                        </h3>
                        <p className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line font-normal">
                          {area.definition}
                        </p>
                      </div>
                    </div>

                    {/* Focus Areas Grid */}
                    <div className="p-8 sm:p-10 bg-slate-50/50">
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <h3 className="text-lg font-bold text-navy-950">
                            Areas of Focus
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Official priority commitments established under Article 4.{idx + 1}
                          </p>
                        </div>
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-200 text-slate-700">
                          {area.focus_areas?.length || 0} Priorities
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {area.focus_areas?.map((fa, fIdx) => (
                          <div
                            key={fa.id}
                            className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-gold-400 hover:shadow-xs transition-all duration-200 flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between mb-2.5">
                                <span className="text-[10px] font-black tracking-wider text-slate-400 uppercase">
                                  Focus 4.{idx + 1}.{fIdx + 1}
                                </span>
                                <CheckCircle className="w-4 h-4 text-emerald-600" />
                              </div>
                              <h4 className="text-sm font-bold text-navy-950 mb-2">
                                {fa.name}
                              </h4>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                {fa.description}
                              </p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                              <span className="text-slate-400 font-medium">
                                Active Priority
                              </span>
                              <Link
                                to={`/thematic-areas/${area.slug}`}
                                className="text-navy-900 font-bold hover:text-gold-700 inline-flex items-center gap-1"
                              >
                                Details <ArrowRight className="w-3 h-3" />
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Programmes Cross-Link Banner */}
          <div className="mt-16 bg-navy-900 rounded-3xl p-8 sm:p-12 text-white border-b-4 border-gold-500 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <h3 className="text-xl sm:text-2xl font-black tracking-tight flex items-center justify-center md:justify-start gap-2">
                <Sparkles className="w-5 h-5 text-gold-400" />
                Operational Programmes Directory
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                Explore active civic initiatives and operational projects mapped directly to our thematic areas and focus priorities.
              </p>
            </div>
            <Link
              to="/programmes"
              className="px-6 py-3 bg-gold-500 hover:bg-gold-400 text-navy-950 rounded-xl font-bold text-sm transition-colors shrink-0 shadow-xs"
            >
              Browse Programmes
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

