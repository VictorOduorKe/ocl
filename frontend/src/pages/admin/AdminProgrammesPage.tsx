import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  X,
  Save,
  Search,
  Filter,
  Layers,
  MapPin,
  Calendar
} from 'lucide-react';
import { api } from '../../services/api';
import { Programme, ThematicArea, FocusArea } from '../../types';

export default function AdminProgrammesPage() {
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>([]);
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProg, setEditingProg] = useState<Programme | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [thematicFilter, setThematicFilter] = useState('');
  const [search, setSearch] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    summary: '',
    description: '',
    status: 'ACTIVE',
    lead_person_or_team: '',
    contact_email: '',
    target_audience: '',
    coverage_area: '',
    start_date: '',
    end_date: '',
    is_featured: false,
    is_active: true,
    display_order: 0,
    thematic_area_ids: [] as number[],
    focus_area_ids: [] as number[]
  });

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (thematicFilter) params.thematic_area_id = thematicFilter;
      if (search) params.search = search;

      const [pResp, tResp, fResp] = await Promise.all([
        api.getAdminProgrammes(params),
        api.getAdminThematicAreas(),
        api.getAdminFocusAreas()
      ]);

      if (pResp.success && pResp.data) {
        setProgrammes(pResp.data);
      }
      if (tResp.success && tResp.data) {
        setThematicAreas(tResp.data);
      }
      if (fResp.success && fResp.data) {
        setFocusAreas(fResp.data);
      }
    } catch (e: any) {
      setError(e.message || 'Failed to load programmes.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [statusFilter, thematicFilter, search]);

  function handleOpenCreate() {
    setEditingProg(null);
    setFormData({
      title: '',
      slug: '',
      summary: '',
      description: '',
      status: 'ACTIVE',
      lead_person_or_team: '',
      contact_email: '',
      target_audience: '',
      coverage_area: '',
      start_date: '',
      end_date: '',
      is_featured: false,
      is_active: true,
      display_order: programmes.length + 1,
      thematic_area_ids: thematicAreas[0] ? [thematicAreas[0].id] : [],
      focus_area_ids: []
    });
    setModalOpen(true);
  }

  function handleOpenEdit(prog: Programme) {
    setEditingProg(prog);
    setFormData({
      title: prog.title,
      slug: prog.slug,
      summary: prog.summary || '',
      description: prog.description || '',
      status: prog.status,
      lead_person_or_team: prog.lead_person_or_team || '',
      contact_email: prog.contact_email || '',
      target_audience: prog.target_audience || '',
      coverage_area: prog.coverage_area || '',
      start_date: prog.start_date || '',
      end_date: prog.end_date || '',
      is_featured: prog.is_featured,
      is_active: prog.is_active,
      display_order: prog.display_order,
      thematic_area_ids: prog.thematic_areas?.map((t) => t.id) || [],
      focus_area_ids: prog.focus_areas?.map((f) => f.id) || []
    });
    setModalOpen(true);
  }

  function handleThematicCheckbox(id: number) {
    setFormData((prev) => {
      const exists = prev.thematic_area_ids.includes(id);
      return {
        ...prev,
        thematic_area_ids: exists
          ? prev.thematic_area_ids.filter((tid) => tid !== id)
          : [...prev.thematic_area_ids, id]
      };
    });
  }

  function handleFocusAreaCheckbox(id: number) {
    setFormData((prev) => {
      const exists = prev.focus_area_ids.includes(id);
      return {
        ...prev,
        focus_area_ids: exists
          ? prev.focus_area_ids.filter((fid) => fid !== id)
          : [...prev.focus_area_ids, id]
      };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      if (editingProg) {
        await api.updateAdminProgramme(editingProg.id, formData);
        setSuccess(`Programme "${formData.title}" updated successfully.`);
      } else {
        await api.createAdminProgramme(formData);
        setSuccess(`Programme "${formData.title}" created successfully.`);
      }
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Operation failed. Please review your input.');
    }
  }

  async function handleToggleStatus(prog: Programme) {
    setError(null);
    setSuccess(null);
    try {
      await api.toggleAdminProgrammeStatus(prog.id);
      setSuccess(`Status of "${prog.title}" toggled.`);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to toggle programme status.');
    }
  }

  async function handleDelete(prog: Programme) {
    if (!window.confirm(`Are you sure you want to delete programme "${prog.title}"?`)) {
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await api.deleteAdminProgramme(prog.id);
      setSuccess(`Programme "${prog.title}" deleted.`);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete programme.');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-gold-600" />
            Programme Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Associate operational civic initiatives directly with Article 4 thematic areas and focus priorities.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900 hover:bg-navy-950 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Create Programme
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Filter Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or summary..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900"
          />
        </div>

        <select
          value={thematicFilter}
          onChange={(e) => setThematicFilter(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-navy-900"
        >
          <option value="">All Thematic Areas</option>
          {thematicAreas.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-navy-900"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="PLANNED">Planned</option>
          <option value="COMPLETED">Completed</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* Programmes Table */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse h-28"></div>
          ))}
        </div>
      ) : programmes.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
          <Sparkles className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800 mb-1">No Programmes Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
            No operational programmes exist currently matching your query. Create one to link with Article 4 thematic areas.
          </p>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 bg-navy-900 text-white rounded-xl text-xs font-bold"
          >
            Create New Programme
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Programme</th>
                  <th className="px-6 py-3.5">Thematic Area(s)</th>
                  <th className="px-6 py-3.5">Focus Area(s)</th>
                  <th className="px-6 py-3.5 text-center">Status</th>
                  <th className="px-6 py-3.5 text-center">Featured</th>
                  <th className="px-6 py-3.5 text-center">Visibility</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {programmes.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-navy-950 text-xs sm:text-sm">{p.title}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">/{p.slug}</div>
                      {p.coverage_area && (
                        <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {p.coverage_area}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {p.thematic_areas?.map((t) => (
                          <span
                            key={t.id}
                            className="inline-block px-2 py-0.5 rounded bg-navy-50 text-navy-900 font-bold text-[10px] border border-navy-100"
                          >
                            {t.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {p.focus_areas?.map((f) => (
                          <span
                            key={f.id}
                            className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium text-[9px]"
                          >
                            {f.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {p.is_featured ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-gold-100 text-gold-900 text-[10px] font-bold">
                          Yes
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[10px]">No</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.is_active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {p.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleStatus(p)}
                        title={p.is_active ? 'Hide from public' : 'Publish to public'}
                        className="p-1.5 text-slate-500 hover:text-navy-950 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        {p.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-emerald-600" />}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(p)}
                        title="Edit Programme"
                        className="p-1.5 text-slate-500 hover:text-navy-950 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        title="Delete Programme"
                        className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal for Create/Edit */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <h2 className="text-lg font-bold text-navy-950">
                {editingProg ? 'Edit Programme' : 'Create Operational Programme'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Programme Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Sovereign Civic Intelligence Project"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Slug (Leave blank to generate)
                </label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="e.g., sovereign-civic-intelligence-project"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Summary Teaser *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Brief 1-2 sentence executive summary..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Full Detailed Description
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Comprehensive description, milestones, objectives..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="PLANNED">Planned</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="ON_HOLD">On Hold</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Coverage Area</label>
                  <input
                    type="text"
                    value={formData.coverage_area}
                    onChange={(e) => setFormData({ ...formData, coverage_area: e.target.value })}
                    placeholder="e.g., National or Nairobi County"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Lead Unit / Person</label>
                  <input
                    type="text"
                    value={formData.lead_person_or_team}
                    onChange={(e) => setFormData({ ...formData, lead_person_or_team: e.target.value })}
                    placeholder="e.g., OCL Tech & Research Unit"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={formData.contact_email}
                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                    placeholder="e.g., programmes@civicwatch.ke"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                  />
                </div>
              </div>

              {/* Thematic Areas Association Checkboxes */}
              <div className="pt-2">
                <label className="block font-bold text-slate-700 mb-2">
                  Associated Thematic Areas (Article 4)
                </label>
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  {thematicAreas.map((t) => (
                    <label key={t.id} className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.thematic_area_ids.includes(t.id)}
                        onChange={() => handleThematicCheckbox(t.id)}
                        className="rounded border-slate-300 text-navy-900 focus:ring-navy-900"
                      />
                      <span>{t.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Focus Areas Association Checkboxes */}
              <div className="pt-2">
                <label className="block font-bold text-slate-700 mb-2">
                  Target Focus Areas (Article 4 Seventeen Priorities)
                </label>
                <div className="max-h-40 overflow-y-auto space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  {focusAreas.map((f) => (
                    <label key={f.id} className="flex items-start gap-2 font-medium text-slate-700 cursor-pointer text-[11px]">
                      <input
                        type="checkbox"
                        checked={formData.focus_area_ids.includes(f.id)}
                        onChange={() => handleFocusAreaCheckbox(f.id)}
                        className="rounded border-slate-300 text-navy-900 focus:ring-navy-900 mt-0.5"
                      />
                      <div>
                        <span className="font-bold">{f.name}</span>
                        <span className="text-slate-400 ml-1.5">({f.thematic_area?.name})</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="rounded border-slate-300 text-navy-900 focus:ring-navy-900"
                  />
                  <span>Feature on Landing Page</span>
                </label>

                <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="rounded border-slate-300 text-navy-900 focus:ring-navy-900"
                  />
                  <span>Active & Published</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-navy-900 text-white font-bold hover:bg-navy-950 transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  Save Programme
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

