import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Cpu,
  Landmark,
  Palette,
  Shield,
  CheckCircle2,
  FolderOpen,
  ArrowRight,
  Info,
  Calendar,
  MapPin,
  User,
  HeartHandshake
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { thematicApi, programmeApi } from '../services/api';
import { ThematicArea, FocusArea, Programme } from '../types';
import { useSeoPageData } from '../seo/SeoContext';
import SeoPageContent from '../seo/SeoPageContent';

export default function ThematicAreasPage() {
  const { data: initialAreas } = useSeoPageData<ThematicArea[]>('thematicAreas');
  const { data: initialProgrammes } = useSeoPageData<Programme[]>('thematicProgrammes');
  const [searchParams, setSearchParams] = useSearchParams();
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>(initialAreas ?? []);
  const [activeSlug, setActiveSlug] = useState<string>('technology-and-society');
  const [selectedFocusAreaId, setSelectedFocusAreaId] = useState<number | null>(null);
  const [programmes, setProgrammes] = useState<Programme[]>(initialProgrammes ?? []);
  const [loading, setLoading] = useState(!initialAreas);
  const [programmesLoading, setProgrammesLoading] = useState(false);

  // Sync tab with URL search parameter
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveSlug(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    async function fetchThematicAreas() {
      try {
        setLoading(true);
        const res = await thematicApi.getThematicAreas();
        if (res.success && Array.isArray(res.data)) {
          setThematicAreas(res.data);
          const currentTab = searchParams.get('tab') || res.data[0]?.slug;
          if (currentTab) {
            setActiveSlug(currentTab);
          }
        }
      } catch (err) {
        console.error('Error fetching thematic areas:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchThematicAreas();
  }, []);

  // Fetch associated programmes when active thematic area changes
  useEffect(() => {
    async function fetchProgrammes() {
      if (!activeSlug) return;
      try {
        setProgrammesLoading(true);
        const params: any = { thematic_area_slug: activeSlug };
        if (selectedFocusAreaId) {
          params.focus_area_id = selectedFocusAreaId;
        }
        const res = await programmeApi.getPublicProgrammes(params);
        if (res.success && Array.isArray(res.data)) {
          setProgrammes(res.data);
        }
      } catch (err) {
        console.error('Error fetching programmes:', err);
      } finally {
        setProgrammesLoading(false);
      }
    }
    fetchProgrammes();
  }, [activeSlug, selectedFocusAreaId]);

  const activeArea = thematicAreas.find((a) => a.slug === activeSlug) || thematicAreas[0];

  const handleTabChange = (slug: string) => {
    setActiveSlug(slug);
    setSelectedFocusAreaId(null);
    setSearchParams({ tab: slug });
  };

  const getThematicIcon = (slug: string, className = 'w-5 h-5') => {
    switch (slug) {
      case 'technology-and-society':
        return <Cpu className={className} />;
      case 'good-governance-and-leadership':
        return <Landmark className={className} />;
      case 'culture-and-heritage':
        return <Palette className={className} />;
      default:
        return <Shield className={className} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-navy-900 selection:text-white">

      {/* Header Banner */}
      <div className="bg-navy-950 text-white border-b-4 border-gold-500 py-12 px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="w-full max-w-screen-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-800 border border-navy-700 text-xs font-semibold text-gold-400 mb-4">
            <Shield className="w-3.5 h-3.5" />
            Article 4 Official Charter
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Thematic Areas & Programmes
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            The organisation’s work is organized under three foundational thematic areas and seventeen areas of focus. These priorities drive our grassroots civic technology, institutional accountability, and cultural preservation initiatives.
          </p>

          {/* Navigation Tabs for the 3 Principal Thematic Areas */}
          <div className="mt-8 flex flex-wrap gap-2 sm:gap-3 border-t border-navy-800 pt-6">
            {thematicAreas.map((area) => {
              const isActive = area.slug === activeSlug;
              return (
                <button
                  key={area.id}
                  onClick={() => handleTabChange(area.slug)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    isActive
                      ? 'bg-gold-500 text-navy-950 shadow-md ring-2 ring-gold-400/50'
                      : 'bg-navy-900/80 text-slate-300 hover:text-white hover:bg-navy-800 border border-navy-700'
                  }`}
                >
                  {getThematicIcon(area.slug, 'w-4 h-4')}
                  <span>{area.name}</span>
                  <span
                    className={`ml-1 text-[11px] px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-navy-950/20 text-navy-950' : 'bg-navy-800 text-slate-400'
                    }`}
                  >
                    {area.focus_areas?.length || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <SeoPageContent pageKey="thematic_areas" />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-10">
        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-40 bg-slate-200 rounded-2xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-28 bg-slate-200 rounded-xl" />
              ))}
            </div>
          </div>
        ) : activeArea ? (
          <div className="space-y-10">
            {/* Thematic Area Definition Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-navy-50 border border-navy-100 flex items-center justify-center text-navy-900">
                    {getThematicIcon(activeArea.slug, 'w-6 h-6 text-gold-600')}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Thematic Area
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-navy-950 tracking-tight">
                      {activeArea.name}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Active Charter Area
                  </span>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-navy-50 text-navy-800 border border-navy-200">
                    {activeArea.focus_areas?.length || 0} Focus Areas
                  </span>
                </div>
              </div>

              {/* Official Unabridged Definition */}
              <div className="mt-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Official Definition
                </h3>
                <div className="text-slate-700 text-sm sm:text-base leading-relaxed space-y-3 font-normal">
                  {activeArea.definition.split('\n\n').map((paragraph, idx) => (
                    <p key={idx} className="leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* Focus Areas Section */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-navy-950 tracking-tight">
                    Areas of Focus ({activeArea.focus_areas?.length || 0})
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Specific mandates and programmatic directions established under {activeArea.name}.
                  </p>
                </div>

                {selectedFocusAreaId && (
                  <button
                    onClick={() => setSelectedFocusAreaId(null)}
                    className="self-start sm:self-auto text-xs font-semibold text-navy-700 hover:text-navy-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    Clear Focus Filter
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {activeArea.focus_areas?.map((fa, index) => {
                  const isSelected = selectedFocusAreaId === fa.id;
                  const isGbv = fa.slug === 'gender-based-violence-gbv';
                  const isDigitalRightsSafety = fa.slug === 'digital-rights-and-safety';
                  const isDigitalRightsTech = fa.slug === 'digital-rights-and-technology';

                  return (
                    <div
                      key={fa.id}
                      onClick={() => setSelectedFocusAreaId(isSelected ? null : fa.id)}
                      className={`cursor-pointer rounded-2xl border transition-all duration-200 p-5 flex flex-col justify-between ${
                        isSelected
                          ? 'bg-navy-900 text-white border-navy-950 shadow-md ring-2 ring-gold-400'
                          : isGbv
                          ? 'bg-rose-50/60 hover:bg-rose-50 border-rose-200 hover:border-rose-300'
                          : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 shadow-xs'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                              isSelected
                                ? 'bg-navy-800 text-gold-400'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            Focus Area {index + 1}
                          </span>

                          {isGbv && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
                              <HeartHandshake className="w-3 h-3" />
                              Survivor-Centered
                            </span>
                          )}

                          {isDigitalRightsSafety && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                              Privacy & Safety
                            </span>
                          )}

                          {isDigitalRightsTech && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 border border-indigo-200">
                              Human Rights
                            </span>
                          )}
                        </div>

                        <h4
                          className={`text-base font-bold tracking-tight mb-2 ${
                            isSelected ? 'text-white' : 'text-navy-950'
                          }`}
                        >
                          {fa.name}
                        </h4>

                        <p
                          className={`text-xs leading-relaxed ${
                            isSelected ? 'text-slate-300' : 'text-slate-600'
                          }`}
                        >
                          {fa.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100/20 flex items-center justify-between text-[11px]">
                        <span
                          className={`font-semibold ${
                            isSelected ? 'text-gold-400' : 'text-slate-500'
                          }`}
                        >
                          {isSelected ? 'Filtering programmes' : 'Click to filter programmes'}
                        </span>
                        <ArrowRight
                          className={`w-3.5 h-3.5 ${
                            isSelected ? 'text-gold-400' : 'text-slate-400'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Special Note for Gender-Based Violence (GBV) */}
              {activeArea.slug === 'technology-and-society' && (
                <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 flex items-start gap-3.5 text-xs text-amber-900">
                  <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold text-amber-950">
                      Organizational Safeguards: Focus Area 5 – Gender-Based Violence (GBV)
                    </span>
                    <p className="leading-relaxed text-amber-800">
                      Open Civic AI Lab promotes awareness, protection, advocacy, and respectful referrals regarding online harassment, cyberbullying, technology-facilitated abuse, and sexual exploitation. We uphold strict survivor confidentiality, ethical evidence standards, and trauma-informed design across all public platforms.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Associated Operational Programmes */}
            <div className="border-t border-slate-200 pt-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-navy-950 tracking-tight flex items-center gap-2">
                    <FolderOpen className="w-5 h-5 text-gold-600" />
                    Associated Programmes & Initiatives
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Active operational programmes aligned with {activeArea.name}
                    {selectedFocusAreaId && ' (Filtered by selected focus area)'}.
                  </p>
                </div>

                <Link
                  to="/programmes"
                  className="text-xs font-bold text-navy-900 hover:text-navy-950 flex items-center gap-1 hover:underline"
                >
                  View All Programmes
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {programmesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
                  <div className="h-32 bg-slate-200 rounded-xl" />
                  <div className="h-32 bg-slate-200 rounded-xl" />
                </div>
              ) : programmes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {programmes.map((prog) => (
                    <div
                      key={prog.id}
                      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-navy-300 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {prog.status}
                          </span>
                          {prog.location && (
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {prog.location}
                            </span>
                          )}
                        </div>

                        <h4 className="text-base font-bold text-navy-950 mb-2">{prog.title}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
                          {prog.description}
                        </p>

                        {prog.focus_areas && prog.focus_areas.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {prog.focus_areas.map((fa) => (
                              <span
                                key={fa.id}
                                className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                              >
                                {fa.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        {prog.lead_person && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3 text-slate-400" />
                            Lead: {prog.lead_person}
                          </span>
                        )}
                        {prog.start_date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            {new Date(prog.start_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Clear, non-fabricated Empty State */
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center max-w-2xl mx-auto">
                  <div className="w-12 h-12 bg-slate-100 text-slate-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <FolderOpen className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-navy-950 mb-1">
                    No Operational Programmes Currently Listed
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    The 17 areas of focus represent organizational priorities and strategic directions. Operational programmes are published following formal approval and stakeholder alignment.
                  </p>
                  <div className="mt-5 flex items-center justify-center gap-3">
                    <Link
                      to="/reports/new"
                      className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-950 text-white text-xs font-bold transition-colors"
                    >
                      Submit a Community Observation
                    </Link>
                    <Link
                      to="/petitions"
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
                    >
                      Explore Civic Petitions
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500">
            Thematic area not found.
          </div>
        )}
      </main>

    </div>
  );
}
