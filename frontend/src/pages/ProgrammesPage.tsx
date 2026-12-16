import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FolderOpen,
  Search,
  Filter,
  Calendar,
  MapPin,
  User,
  ArrowRight,
  Layers,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { programmeApi, thematicApi } from '../services/api';
import { Programme, ThematicArea, FocusArea } from '../types';
import { useSeoPageData } from '../seo/SeoContext';
import SeoPageContent from '../seo/SeoPageContent';

export default function ProgrammesPage() {
  const { data: initialProgrammes } = useSeoPageData<Programme[]>('programmes');
  const { data: initialAreas } = useSeoPageData<ThematicArea[]>('thematicAreas');
  const [searchParams, setSearchParams] = useSearchParams();
  const [programmes, setProgrammes] = useState<Programme[]>(initialProgrammes ?? []);
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>(initialAreas ?? []);
  const [loading, setLoading] = useState(!initialProgrammes);

  const [thematicAreaFilter, setThematicAreaFilter] = useState(searchParams.get('thematic_area') || '');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');

  useEffect(() => {
    async function loadThematicAreas() {
      try {
        const res = await thematicApi.getThematicAreas();
        if (res.success && Array.isArray(res.data)) {
          setThematicAreas(res.data);
        }
      } catch (err) {
        console.error('Failed to load thematic areas:', err);
      }
    }
    loadThematicAreas();
  }, []);

  useEffect(() => {
    async function loadProgrammes() {
      try {
        setLoading(true);
        const params: any = {};
        if (thematicAreaFilter) params.thematic_area_slug = thematicAreaFilter;
        if (searchQuery) params.search = searchQuery;
        if (statusFilter) params.status = statusFilter;

        const res = await programmeApi.getPublicProgrammes(params);
        if (res.success && Array.isArray(res.data)) {
          setProgrammes(res.data);
        }
      } catch (err) {
        console.error('Failed to load programmes:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProgrammes();
  }, [thematicAreaFilter, searchQuery, statusFilter]);

  const handleFilterChange = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);

    if (key === 'thematic_area') setThematicAreaFilter(value);
    if (key === 'status') setStatusFilter(value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchQuery) {
      newParams.set('search', searchQuery);
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-navy-900 selection:text-white">

      {/* Header Banner */}
      <div className="bg-navy-950 text-white border-b-4 border-gold-500 py-12 px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="w-full max-w-screen-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-800 border border-navy-700 text-xs font-semibold text-gold-400 mb-4">
            <FolderOpen className="w-3.5 h-3.5" />
            Article 4 Delivery Engine
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Programmes & Operational Initiatives
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Discover community-facing programmes and projects implemented under Open Civic AI Lab’s official thematic areas.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <Link
              to="/thematic-areas"
              className="inline-flex items-center gap-1.5 text-gold-400 hover:text-gold-300 font-semibold"
            >
              <Layers className="w-4 h-4" />
              <span>Explore Thematic Pillars & 17 Focus Areas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <SeoPageContent pageKey="programmes" />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-10">
        {/* Filters & Search */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search programmes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-navy-900 focus:bg-white"
              />
            </form>

            {/* Thematic Area Filter */}
            <div>
              <select
                value={thematicAreaFilter}
                onChange={(e) => handleFilterChange('thematic_area', e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy-900 focus:bg-white"
              >
                <option value="">All Thematic Areas</option>
                {thematicAreas.map((area) => (
                  <option key={area.id} value={area.slug}>
                    {area.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={statusFilter}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy-900 focus:bg-white"
              >
                <option value="">All Operational Statuses</option>
                <option value="PLANNING">Planning</option>
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Completed</option>
                <option value="ON_HOLD">On Hold</option>
              </select>
            </div>
          </div>
        </div>

        {/* Programmes Listing */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-slate-200 rounded-2xl" />
            ))}
          </div>
        ) : programmes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programmes.map((programme) => (
              <div
                key={programme.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-navy-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-navy-50 text-navy-800 border border-navy-200">
                      {programme.thematic_area?.name || 'General'}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {programme.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-navy-950 mb-2">{programme.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
                    {programme.description}
                  </p>

                  {programme.focus_areas && programme.focus_areas.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {programme.focus_areas.map((fa) => (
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

                <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                  {programme.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{programme.location}</span>
                    </div>
                  )}
                  {programme.lead_person && (
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>Lead: {programme.lead_person}</span>
                    </div>
                  )}
                  {programme.start_date && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Commenced: {new Date(programme.start_date).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty state */
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center max-w-2xl mx-auto">
            <div className="w-14 h-14 bg-slate-100 text-slate-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-navy-950 mb-1">
              No Published Programmes Match Your Criteria
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
              We uphold transparency and do not list fabricated programmes. All official initiatives are vetted through our 17 priority focus areas.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/thematic-areas"
                className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-950 text-white text-xs font-bold transition-colors"
              >
                Review Official Thematic Areas
              </Link>
              <button
                onClick={() => {
                  setThematicAreaFilter('');
                  setSearchQuery('');
                  setStatusFilter('');
                  setSearchParams({});
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}
      </main>

    </div>
  );
}
