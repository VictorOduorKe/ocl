import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  AlertCircle,
  X,
  Save,
  Filter,
  Layers
} from 'lucide-react';
import { api } from '../../services/api';
import { FocusArea, ThematicArea } from '../../types';

export default function AdminFocusAreasPage() {
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>([]);
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedThematic, setSelectedThematic] = useState<string>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFa, setEditingFa] = useState<FocusArea | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    thematic_area_id: 1,
    name: '',
    slug: '',
    description: '',
    display_order: 0,
    is_active: true
  });

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const [tResp, fResp] = await Promise.all([
        api.getAdminThematicAreas(),
        api.getAdminFocusAreas(selectedThematic ? { thematic_area_id: selectedThematic } : {})
      ]);

      if (tResp.success && tResp.data) {
        setThematicAreas(tResp.data);
      }
      if (fResp.success && fResp.data) {
        setFocusAreas(fResp.data);
      }
    } catch (e: any) {
      setError(e.message || 'Failed to load focus areas.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [selectedThematic]);

  function handleOpenCreate() {
    setEditingFa(null);
    setFormData({
      thematic_area_id: thematicAreas[0]?.id || 1,
      name: '',
      slug: '',
      description: '',
      display_order: focusAreas.length + 1,
      is_active: true
    });
    setModalOpen(true);
  }

  function handleOpenEdit(fa: FocusArea) {
    setEditingFa(fa);
    setFormData({
      thematic_area_id: fa.thematic_area_id,
      name: fa.name,
      slug: fa.slug,
      description: fa.description,
      display_order: fa.display_order,
      is_active: fa.is_active
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      if (editingFa) {
        await api.updateAdminFocusArea(editingFa.id, formData);
        setSuccess(`Focus area "${formData.name}" updated successfully.`);
      } else {
        await api.createAdminFocusArea(formData);
        setSuccess(`Focus area "${formData.name}" created successfully.`);
      }
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Operation failed. Please review your input.');
    }
  }

  async function handleToggleStatus(fa: FocusArea) {
    setError(null);
    setSuccess(null);
    try {
      await api.toggleAdminFocusAreaStatus(fa.id);
      setSuccess(`Status of "${fa.name}" toggled.`);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to toggle status.');
    }
  }

  async function handleDelete(fa: FocusArea) {
    if (!window.confirm(`Are you sure you want to delete focus area "${fa.name}"?`)) {
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await api.deleteAdminFocusArea(fa.id);
      setSuccess(`Focus area "${fa.name}" deleted.`);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete focus area.');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-gold-600" />
            Areas of Focus Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Article 4 Seventeen Authoritative Priorities across Technology, Governance, and Culture.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900 hover:bg-navy-950 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Add Area of Focus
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
      <div className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <Filter className="w-4 h-4 text-slate-400" />
        <span className="text-xs font-bold text-slate-700">Filter by Thematic Area:</span>
        <select
          value={selectedThematic}
          onChange={(e) => setSelectedThematic(e.target.value)}
          className="px-3 py-1.5 text-xs font-medium rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-navy-900"
        >
          <option value="">All Thematic Areas (17 Focus Areas)</option>
          {thematicAreas.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <span className="text-xs text-slate-400 ml-auto font-medium">
          Showing {focusAreas.length} Priorities
        </span>
      </div>

      {/* Focus Areas Table */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse h-24"></div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Order</th>
                  <th className="px-6 py-3.5">Focus Area</th>
                  <th className="px-6 py-3.5">Thematic Area</th>
                  <th className="px-6 py-3.5">Article 4 Description</th>
                  <th className="px-6 py-3.5 text-center">Programmes</th>
                  <th className="px-6 py-3.5 text-center">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {focusAreas.map((fa) => (
                  <tr key={fa.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-400">
                      #{fa.display_order}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-navy-950 text-xs sm:text-sm">{fa.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">/{fa.slug}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-navy-50 text-navy-900 font-bold text-[10px] border border-navy-100">
                        {fa.thematic_area?.name || 'Assigned'}
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-sm">
                      <p className="line-clamp-2 text-slate-600 text-[11px] leading-relaxed">
                        {fa.description}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-slate-100 font-bold text-[11px] text-slate-700">
                        {fa.programmes_count ?? (fa.programmes?.length || 0)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          fa.is_active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {fa.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleStatus(fa)}
                        title={fa.is_active ? 'Deactivate' : 'Activate'}
                        className="p-1.5 text-slate-500 hover:text-navy-950 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        {fa.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-emerald-600" />}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(fa)}
                        title="Edit Focus Area"
                        className="p-1.5 text-slate-500 hover:text-navy-950 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(fa)}
                        title="Delete (if no programmes)"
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
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <h2 className="text-lg font-bold text-navy-950">
                {editingFa ? 'Edit Area of Focus' : 'Create Area of Focus'}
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
                  Parent Thematic Area *
                </label>
                <select
                  required
                  value={formData.thematic_area_id}
                  onChange={(e) => setFormData({ ...formData, thematic_area_id: parseInt(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                >
                  {thematicAreas.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Focus Area Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Digital Rights and Safety"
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
                  placeholder="e.g., digital-rights-and-safety"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Official Mandate Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Official priority description as codified in Article 4..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Display Order</label>
                <input
                  type="number"
                  value={formData.display_order}
                  onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="fa_active_toggle"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="rounded border-slate-300 text-navy-900 focus:ring-navy-900"
                />
                <label htmlFor="fa_active_toggle" className="font-bold text-slate-700">
                  Active Priority on Public Portal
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
                  Save Area of Focus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

