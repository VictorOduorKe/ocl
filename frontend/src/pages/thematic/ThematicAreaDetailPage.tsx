import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Cpu,
  ShieldCheck,
  Landmark,
  Layers,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Calendar,
  Users,
  Mail,
  HeartHandshake,
  ShieldAlert,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { api } from '../../services/api';
import { ThematicArea, FocusArea, Programme } from '../../types';
import { useSeoPageData } from '../../seo/SeoContext';
import SeoPageContent from '../../seo/SeoPageContent';

export default function ThematicAreaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: initialArea, setData: setSeoArea } = useSeoPageData<ThematicArea>('thematicArea');
  const matchingInitialArea = initialArea?.slug === slug ? initialArea : null;
  const [thematicArea, setThematicArea] = useState<ThematicArea | null>(matchingInitialArea);
  const [loading, setLoading] = useState(!matchingInitialArea);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDetail() {
      if (!slug) return;
      try {
        setLoading(true);
        const response = await api.getThematicArea(slug);
        if (response.success && response.data) {
          setThematicArea(response.data);
          setSeoArea(response.data);
        } else {
          setError('Thematic area could not be found.');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load thematic area.');
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [slug]);

  const iconMap: Record<string, React.ElementType> = {
    Cpu,
    ShieldCheck,
    Landmark
  };

  const IconComponent = (thematicArea?.icon && iconMap[thematicArea.icon])
    ? iconMap[thematicArea.icon]
    : Cpu;

  const isTechAndSociety = thematicArea?.slug === 'technology-and-society';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-navy-900 selection:text-white">

      <main className="flex-1 py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-6">
            <Link to="/" className="hover:text-navy-900 transition-colors">Home</Link>
            <span>/</span>
            <Link to="/thematic-areas" className="hover:text-navy-900 transition-colors">Thematic Areas</Link>
            <span>/</span>
            <span className="text-navy-900 truncate max-w-xs">{thematicArea?.name || slug}</span>
          </div>

          {loading ? (
            <div className="bg-white rounded-3xl p-10 border border-slate-200 animate-pulse space-y-6">
              <div className="h-10 bg-slate-200 rounded w-1/2"></div>
              <div className="h-24 bg-slate-100 rounded"></div>
              <div className="h-40 bg-slate-100 rounded"></div>
            </div>
          ) : error || !thematicArea ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-2xl mx-auto">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-slate-900 mb-2">Thematic Area Not Found</h2>
              <p className="text-sm text-slate-600 mb-6">
                {error || 'The requested thematic area record could not be located.'}
              </p>
              <Link
                to="/thematic-areas"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy-900 text-white rounded-xl text-xs font-bold"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Thematic Directory
              </Link>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Header Hero Card */}
              <div className="bg-navy-950 text-white rounded-3xl p-8 sm:p-12 border-b-4 border-gold-500 shadow-sm relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 relative z-10">
                  <div className="flex items-start gap-5">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-gold-400 shrink-0">
                      <IconComponent className="w-9 h-9 sm:w-10 sm:h-10" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-bold text-gold-400 uppercase tracking-widest">
                          Article 4 Mandate
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-medium text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Active Thematic Area
                        </span>
                      </div>
                      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
                        {thematicArea.name}
                      </h1>
                      {thematicArea.description && (
                        <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                          {thematicArea.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <Link
                    to="/thematic-areas"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    All Thematic Areas
                  </Link>
                </div>

                {/* Authoritative Unabridged Definition */}
                <div className="mt-8 pt-8 border-t border-white/10">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gold-400 mb-3 flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    Official Constitutional Definition
                  </h2>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <p className="text-sm sm:text-base text-slate-100 leading-relaxed whitespace-pre-line font-normal">
                      {thematicArea.definition}
                    </p>
                  </div>
                </div>
              </div>

              <SeoPageContent pageKey="thematic_area_detail" />

              {/* Areas of Focus Section */}
              <section className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-navy-950 tracking-tight flex items-center gap-2.5">
                    <CheckCircle2 className="w-6 h-6 text-gold-600" />
                    Authoritative Areas of Focus ({thematicArea.focus_areas?.length || 0})
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Every priority below is codified in Article 4 of our organisational charter and guides our programmatic activities.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {thematicArea.focus_areas?.map((fa, index) => {
                    const isGbv = fa.slug === 'gender-based-violence-gbv';
                    const isDigitalSafety = fa.slug === 'digital-rights-and-safety';
                    const isDigitalTech = fa.slug === 'digital-rights-and-technology';

                    return (
                      <div
                        key={fa.id}
                        className={`bg-white rounded-2xl p-6 border transition-all duration-200 flex flex-col justify-between ${
                          isGbv
                            ? 'border-indigo-200 bg-indigo-50/20 shadow-xs'
                            : 'border-slate-200 hover:border-gold-400 shadow-xs'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                              Priority #{index + 1}
                            </span>
                            {isGbv ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                                Protection & Care
                              </span>
                            ) : isDigitalSafety ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                                Rights & Privacy
                              </span>
                            ) : isDigitalTech ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 border border-cyan-200">
                                Anti-Abuse
                              </span>
                            ) : (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            )}
                          </div>

                          <h3 className="text-base font-bold text-navy-950 mb-2">
                            {fa.name}
                          </h3>

                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {fa.description}
                          </p>
                        </div>

                        {/* Special Note for GBV focus area */}
                        {isGbv && (
                          <div className="mt-4 pt-3 border-t border-indigo-100 bg-indigo-50/50 rounded-xl p-3 text-[11px] text-indigo-900 leading-normal flex items-start gap-2">
                            <ShieldAlert className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
                            <span>
                              Survivor-centred support: We champion digital safety, cyberbullying mitigation, and verified public referral linkages.
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Special Sensitive Content Safeguard Notice (Phase Six GBV Compliance) */}
              {isTechAndSociety && (
                <section className="bg-white border-2 border-indigo-100 rounded-3xl p-8 sm:p-10 shadow-xs">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0">
                      <HeartHandshake className="w-6 h-6" />
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-navy-950">
                          Gender-Based Violence & Digital Safety Commitments
                        </h3>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                          Safeguards Protocol
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-4xl">
                        Open Civic AI Lab strictly upholds respectful, ethical, and survivor-centred practices. In accordance with organizational policy:
                      </p>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700 pt-2">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>Technology-facilitated abuse prevention and advocacy</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>Online harassment and cyberbullying mitigation education</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>Strict privacy protection with zero unverified contact claims</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>Confidentiality safeguards for all community interactions</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </section>
              )}

              {/* Associated Operational Programmes */}
              <section className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-black text-navy-950 tracking-tight">
                      Associated Operational Programmes
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      Active and planned initiatives advancing this thematic area.
                    </p>
                  </div>
                  <Link
                    to="/programmes"
                    className="text-xs font-bold text-navy-900 hover:text-gold-700 flex items-center gap-1"
                  >
                    All Programmes &rarr;
                  </Link>
                </div>

                {(!thematicArea.programmes || thematicArea.programmes.length === 0) ? (
                  /* Graceful Empty State - No fabricated programmes */
                  <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center">
                    <HelpCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-slate-800 mb-1">
                      No Operational Programmes Currently Active
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed mb-6">
                      Open Civic AI Lab only publishes accredited, fully validated operational initiatives. New programmes aligned with {thematicArea.name} are announced through administrative approval.
                    </p>
                    <Link
                      to="/programmes"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
                    >
                      Browse All Organisational Programmes
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {thematicArea.programmes.map((prog) => (
                      <div
                        key={prog.id}
                        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-gold-400 transition-colors"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                              {prog.status}
                            </span>
                            {prog.is_featured && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gold-100 text-gold-900 border border-gold-300">
                                Featured
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-bold text-navy-950 mb-2">
                            {prog.title}
                          </h4>
                          <p className="text-xs text-slate-600 line-clamp-3 mb-4">
                            {prog.summary || prog.description}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="text-slate-500 truncate max-w-[150px]">
                            {prog.coverage_area || 'National Scope'}
                          </span>
                          <Link
                            to={`/programmes/${prog.slug}`}
                            className="font-bold text-navy-900 hover:text-gold-700"
                          >
                            View Programme &rarr;
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

