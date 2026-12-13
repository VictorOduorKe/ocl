import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Layers,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Cpu,
  ShieldCheck,
  Landmark
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { api } from '../../services/api';
import { Programme, ThematicArea } from '../../types';

export default function ProgrammesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const selectedThematic = searchParams.get('thematic_area') || '';
  const selectedStatus = searchParams.get('status') || '';
  const search = searchParams.get('search') || '';

  useEffect(() => {
    async function loadThematics() {
      try {
        const resp = await api.getThematicAreas();
        if (resp.success && resp.data) {
          setThematicAreas(resp.data);
        }
      } catch (e) {
        console.error('Failed to load thematic areas', e);
      }
    }
    loadThematics();
  }, []);

  useEffect(() => {
    async function fetchProgrammes() {
      try {
        setLoading(true);
        const params: any = {};
        if (selectedThematic) params.thematic_area = selectedThematic;
        if (selectedStatus) params.status = selectedStatus;
        if (search) params.search = search;

        const resp = await api.getProgrammes(params);
        if (resp.success && resp.data) {
          setProgrammes(resp.data);
          setTotal(resp.pagination?.total || resp.data.length);
        }
      } catch (e) {
        console.error('Failed to fetch programmes', e);
      } finally {
        setLoading(false);
      }
    }
    fetchProgrammes();
  }, [selectedThematic, selectedStatus, search]);

  function handleThematicFilter(slug: string) {
    const next = new URLSearchParams(searchParams);
    if (slug) {
      next.set('thematic_area', slug);
    } else {
      next.delete('thematic_area');
    }
    setSearchParams(next);
  }

  function handleStatusFilter(status: string) {
    const next = new URLSearchParams(searchParams);
    if (status) {
      next.set('status', status);
    } else {
      next.delete('status');
    }
    setSearchParams(next);
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const query = formData.get('query') as string;
    const next = new URLSearchParams(searchParams);
    if (query) {
      next.set('search', query);
    } else {
      next.delete('search');
    }
    setSearchParams(next);
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-navy-900 selection:text-white">

      <main className="flex-1 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-10">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-3">
              <Link to="/" className="hover:text-navy-900 transition-colors">Home</Link>
              <span>/</span>
              <span className="text-navy-900">Programmes</span>
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-100 text-gold-900 border border-gold-300 text-xs font-bold uppercase tracking-wider mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-gold-700" />
                  Operational Directory
                </div>
                <h1 className="text-3xl sm:text-4xl font-black text-navy-950 tracking-tight">
                  Organisational Programmes
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  Operational initiatives and civic programs structured strictly under Article 4 thematic mandates and priority focus areas.
                </p>
              </div>

              <Link
                to="/thematic-areas"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-gold-500 text-xs font-bold text-navy-950 transition-colors shrink-0 shadow-xs"
              >
                <Layers className="w-4 h-4 text-gold-600" />
                View Thematic Areas & Focus Mandates
              </Link>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs mb-8 space-y-4">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              {/* Search Form */}
              <form onSubmit={handleSearch} className="flex-1 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="query"
                  defaultValue={search}
                  placeholder="Search programmes by title or description..."
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 focus:border-transparent"
                />
              </form>

              {/* Status Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Status:</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => handleStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-navy-900"
                >
                  <option value="">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="PLANNED">Planned</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
            </div>

            {/* Thematic Area Pills */}
            <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-500 mr-1">Thematic Area:</span>
              <button
                onClick={() => handleThematicFilter('')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  !selectedThematic
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All Thematic Areas
              </button>
              {thematicAreas.map((area) => (
                <button
                  key={area.id}
                  onClick={() => handleThematicFilter(area.slug)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    selectedThematic === area.slug
                      ? 'bg-navy-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {area.name}
                </button>
              ))}
            </div>
          </div>

          {/* Programmes List */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse h-64"></div>
              ))}
            </div>
          ) : programmes.length === 0 ? (
            /* Graceful Empty State - Respects Mandate against fabricated programmes */
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-2xl mx-auto">
              <HelpCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h2 className="text-lg font-bold text-navy-950 mb-2">
                No Operational Programmes Found
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
                Open Civic AI Lab strictly displays genuine accredited initiatives. There are currently no public operational programmes matching your selection.
              </p>
              {(selectedThematic || selectedStatus || search) && (
                <button
                  onClick={() => setSearchParams({})}
                  className="px-4 py-2 bg-navy-900 text-white text-xs font-bold rounded-xl"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {programmes.map((prog) => (
                <article
                  key={prog.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-gold-400 shadow-xs flex flex-col justify-between transition-all group"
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

                    <h2 className="text-lg font-bold text-navy-950 mb-2 group-hover:text-gold-700 transition-colors">
                      {prog.title}
                    </h2>

                    <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
                      {prog.summary || prog.description}
                    </p>

                    {/* Thematic Area Tags */}
                    {prog.thematic_areas && prog.thematic_areas.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {prog.thematic_areas.map((t) => (
                          <span
                            key={t.id}
                            className="text-[10px] font-bold px-2 py-0.5 rounded bg-navy-50 text-navy-800 border border-navy-100"
                          >
                            {t.name}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Focus Area Tags */}
                    {prog.focus_areas && prog.focus_areas.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {prog.focus_areas.map((f) => (
                          <span
                            key={f.id}
                            className="text-[9px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600"
                          >
                            {f.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 truncate max-w-[150px]">
                      {prog.coverage_area || 'National Scope'}
                    </span>
                    <Link
                      to={`/programmes/${prog.slug}`}
                      className="font-bold text-navy-900 hover:text-gold-700 inline-flex items-center gap-1"
                    >
                      View Details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

    </div>
  );
}

