import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Users,
  CheckCircle2,
  Clock,
  Search,
  Plus,
  ShieldCheck,
  AlertCircle,
  MapPin,
  Building,
  ChevronRight,
  Filter,
  Sparkles
} from 'lucide-react';
import { participationApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const KENYA_COUNTIES = [
  'All Counties',
  'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo Marakwet', 'Embu', 'Garissa',
  'Homa Bay', 'Isiolo', 'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi',
  'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia', 'Lamu',
  'Machakos', 'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori', 'Mombasa',
  'Murang\'a', 'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua',
  'Nyeri', 'Samburu', 'Siaya', 'Taita Taveta', 'Tana River', 'Tharaka Nithi',
  'Trans Nzoia', 'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot'
];

const PETITION_CATEGORIES = [
  'All Categories',
  'Public Safety',
  'Infrastructure',
  'Healthcare',
  'Education',
  'Environment',
  'Budget & Finance',
  'Governance & Accountability',
  'Youth & Social Development'
];

interface PetitionItem {
  id: number;
  title: string;
  summary: string;
  description?: string;
  purpose?: string;
  category: string;
  county: string;
  sub_county?: string;
  target_authority?: string;
  targetAuthority?: string;
  requested_action?: string;
  closingDate?: string;
  quorum_requirement?: number;
  quorumRequirement?: number;
  signature_count?: number;
  signatureCount?: number;
  status: string;
  creator_id?: number;
  creator?: {
    id: number;
    fullName?: string;
    name?: string;
    county?: string;
  };
  created_at?: string;
  createdAt?: string;
}

interface ParticipationStats {
  petitions?: {
    total?: number;
    published?: number;
    quorumReached?: number;
    signatures?: number;
  };
  hearings?: {
    total?: number;
    scheduled?: number;
  };
  legislation?: {
    total?: number;
    feedbackCount?: number;
  };
}

export default function PetitionsPage() {
  const { user, isAuthenticated } = useAuth();
  const [petitions, setPetitions] = useState<PetitionItem[]>([]);
  const [stats, setStats] = useState<ParticipationStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState<string>('');
  const [selectedCounty, setSelectedCounty] = useState<string>('All Counties');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Create Modal
  const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);
  const [createLoading, setCreateLoading] = useState<boolean>(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    description: '',
    purpose: '',
    category: 'Public Safety',
    county: user?.county || 'Nairobi',
    sub_county: '',
    target_authority: '',
    requested_action: '',
    supporting_information: '',
    quorum_requirement: 50
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const params: Record<string, string | number> = {};
      if (search.trim()) params.search = search.trim();
      if (selectedCounty !== 'All Counties') params.county = selectedCounty;
      if (selectedCategory !== 'All Categories') params.category = selectedCategory;
      if (statusFilter !== 'ALL') params.status = statusFilter;

      const [petitionsRes, statsRes] = await Promise.all([
        participationApi.listPetitions(params),
        participationApi.getParticipationStats().catch(() => null)
      ]);

      const items = Array.isArray(petitionsRes.data)
        ? petitionsRes.data
        : (petitionsRes.data?.data || petitionsRes.petitions || []);
      setPetitions(items);
      if (statsRes?.data) setStats(statsRes.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load petitions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCounty, selectedCategory, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreateLoading(true);
      setCreateError(null);
      setCreateSuccess(null);

      const payload = {
        ...formData,
        county: formData.county === 'All Counties' ? 'Nairobi' : formData.county,
        quorum_requirement: Number(formData.quorum_requirement)
      };

      await participationApi.createPetition(payload);
      setCreateSuccess(
        'Petition registered successfully! It is now pending administrative review before being published.'
      );
      setFormData({
        title: '',
        summary: '',
        description: '',
        purpose: '',
        category: 'Public Safety',
        county: user?.county || 'Nairobi',
        sub_county: '',
        target_authority: '',
        requested_action: '',
        supporting_information: '',
        quorum_requirement: 50
      });
      fetchData();
      setTimeout(() => {
        setCreateModalOpen(false);
        setCreateSuccess(null);
      }, 2000);
    } catch (err: any) {
      setCreateError(err.message || 'Failed to submit petition.');
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-emerald-900 via-stone-900 to-stone-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-emerald-500/10 transform skew-x-12 translate-x-16 pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/60 border border-emerald-600/40 text-emerald-300 text-xs font-medium tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                Article 37 & 119 Constitutional Mechanism
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-serif text-white">
                Civic Petitions
              </h1>
              <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
                Direct citizen legislative petitions to county and national authorities. Demand formal institutional response, public hearings, and policy reforms backed by verified signatures.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {isAuthenticated ? (
                <button
                  onClick={() => setCreateModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-lg shadow-emerald-900/30 transition-all hover:scale-105"
                >
                  <Plus className="w-5 h-5" />
                  <span>Start a Petition</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-medium shadow-lg transition-all"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>Sign In to Petition</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">Active Petitions</p>
              <p className="text-2xl font-bold text-stone-900 font-mono">
                {stats?.petitions?.published ?? petitions.length}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-700 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">Signatures Cast</p>
              <p className="text-2xl font-bold text-stone-900 font-mono">
                {stats?.petitions?.signatures ?? 0}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-700 rounded-lg">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">Quorum Reached</p>
              <p className="text-2xl font-bold text-stone-900 font-mono">
                {stats?.petitions?.quorumReached ?? 0}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-700 rounded-lg">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">Budget Hearings</p>
              <p className="text-2xl font-bold text-stone-900 font-mono">
                {stats?.hearings?.scheduled ?? 0}
              </p>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-stone-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by title, authority or keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <select
                value={selectedCounty}
                onChange={(e) => setSelectedCounty(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-stone-300 bg-white text-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {KENYA_COUNTIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-stone-300 bg-white text-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {PETITION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Filter
              </button>
            </div>
          </form>

          {/* Status Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs sm:text-sm border-t border-stone-100 pt-3">
            <span className="text-stone-400 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Status:
            </span>
            {['ALL', 'PUBLISHED', 'QUORUM_REACHED', 'CLOSED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors ${
                  statusFilter === st
                    ? 'bg-emerald-700 text-white font-medium'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Petitions List / Grid */}
        {loading ? (
          <div className="text-center py-16 bg-white rounded-xl border border-stone-200">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-600 border-t-transparent" />
            <p className="mt-3 text-stone-500 text-sm">Loading active petitions...</p>
          </div>
        ) : error ? (
          <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-3">
            <AlertCircle className="w-6 h-6 flex-shrink-0" />
            <p>{error}</p>
          </div>
        ) : petitions.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-stone-200 p-8 space-y-4">
            <FileText className="w-12 h-12 text-stone-300 mx-auto" />
            <h3 className="text-lg font-semibold text-stone-800">No petitions found</h3>
            <p className="text-stone-500 text-sm max-w-md mx-auto">
              There are no petitions matching your current filter criteria. Be the first to start a petition for your county.
            </p>
            {isAuthenticated && (
              <button
                onClick={() => setCreateModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm hover:bg-emerald-800"
              >
                <Plus className="w-4 h-4" /> Start Petition
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {petitions.map((p) => {
              const signatureCount = p.signature_count ?? p.signatureCount ?? 0;
              const quorumReq = p.quorum_requirement ?? p.quorumRequirement ?? 50;
              const progressPct = Math.min(100, Math.round((signatureCount / quorumReq) * 100));
              const targetAuth = p.target_authority ?? p.targetAuthority ?? 'Public Authority';
              const isQuorumReached = signatureCount >= quorumReq;

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-6 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-md text-xs font-medium">
                        {p.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          p.status === 'PUBLISHED'
                            ? 'bg-blue-50 text-blue-700'
                            : p.status === 'QUORUM_REACHED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {p.status.replace('_', ' ')}
                      </span>
                    </div>

                    <Link to={`/participate/petitions/${p.id}`} className="group block">
                      <h3 className="text-lg font-bold text-stone-900 group-hover:text-emerald-700 transition-colors line-clamp-2">
                        {p.title}
                      </h3>
                      <p className="mt-2 text-stone-600 text-sm line-clamp-3 leading-relaxed">
                        {p.summary}
                      </p>
                    </Link>

                    <div className="space-y-1.5 text-xs text-stone-500 pt-2 border-t border-stone-100">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        <span>County: <strong className="text-stone-700">{p.county}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Building className="w-3.5 h-3.5 text-stone-400" />
                        <span className="truncate">Addressed to: <strong className="text-stone-700">{targetAuth}</strong></span>
                      </div>
                    </div>

                    {/* Quorum Progress */}
                    <div className="pt-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-stone-700">
                          {signatureCount.toLocaleString()} / {quorumReq.toLocaleString()} signatures
                        </span>
                        <span className="font-semibold text-emerald-700">{progressPct}%</span>
                      </div>
                      <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            isQuorumReached ? 'bg-emerald-600' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-3 bg-stone-50 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs text-stone-400">
                      {p.creator?.name || p.creator?.fullName || 'Verified Citizen'}
                    </span>
                    <Link
                      to={`/participate/petitions/${p.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      <span>View & Sign</span>
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Start Petition Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl my-8">
            <div className="flex justify-between items-start border-b border-stone-200 pb-4">
              <div>
                <h3 className="text-xl font-bold text-stone-900">Initiate Public Petition</h3>
                <p className="text-xs text-stone-500 mt-1">
                  Draft a formal petition to institutional authorities under Article 37 & 119.
                </p>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {createSuccess && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <p>{createSuccess}</p>
              </div>
            )}

            {createError && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{createError}</p>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-medium text-stone-700 mb-1">Petition Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Construct Pedestrian Crossing on Outering Road"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {PETITION_CATEGORIES.filter((c) => c !== 'All Categories').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-stone-700 mb-1">Target Authority *</label>
                  <input
                    type="text"
                    required
                    value={formData.target_authority}
                    onChange={(e) => setFormData({ ...formData, target_authority: e.target.value })}
                    placeholder="e.g., Kenya National Highways Authority (KeNHA)"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">County *</label>
                  <select
                    value={formData.county}
                    onChange={(e) => setFormData({ ...formData, county: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {KENYA_COUNTIES.filter((c) => c !== 'All Counties').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-stone-700 mb-1">Sub-County / Ward</label>
                  <input
                    type="text"
                    value={formData.sub_county}
                    onChange={(e) => setFormData({ ...formData, sub_county: e.target.value })}
                    placeholder="e.g., Kibra"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-stone-700 mb-1">Summary *</label>
                <textarea
                  required
                  rows={2}
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Concise 1-2 sentence executive summary of the demand..."
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block font-medium text-stone-700 mb-1">Full Description & Context *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed background, justification, and affected community context..."
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Purpose Statement *</label>
                  <textarea
                    required
                    rows={2}
                    value={formData.purpose}
                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                    placeholder="What constitutional or civic goal does this achieve?"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-medium text-stone-700 mb-1">Requested Action *</label>
                  <textarea
                    required
                    rows={2}
                    value={formData.requested_action}
                    onChange={(e) => setFormData({ ...formData, requested_action: e.target.value })}
                    placeholder="Specific resolution demanded from the authority..."
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-stone-700 mb-1">Signature Quorum Target</label>
                <input
                  type="number"
                  min={5}
                  max={10000}
                  value={formData.quorum_requirement}
                  onChange={(e) => setFormData({ ...formData, quorum_requirement: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <p className="text-[11px] text-stone-400 mt-1">
                  Default target is 50 verified signatures for county petitions.
                </p>
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 text-stone-700 rounded-lg hover:bg-stone-50 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {createLoading ? 'Submitting...' : 'Register Petition'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
