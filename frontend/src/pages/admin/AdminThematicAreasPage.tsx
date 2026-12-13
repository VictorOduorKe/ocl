import React, { useEffect, useState } from 'react';
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  X,
  Cpu,
  ShieldCheck,
  Landmark,
  Save
} from 'lucide-react';
import { api } from '../../services/api';
import { ThematicArea } from '../../types';

export default function AdminThematicAreasPage() {
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<ThematicArea | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    definition: '',
    description: '',
    icon: 'Cpu',
    display_order: 0,
    is_active: true
  });

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const resp = await api.getAdminThematicAreas();
      if (resp.success && resp.data) {
        setThematicAreas(resp.data);
      }
    } catch (e: any) {
      setError(e.message || 'Failed to load thematic areas.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleOpenCreate() {
    setEditingArea(null);
    setFormData({
      name: '',
      slug: '',
      definition: '',
      description: '',
      icon: 'Cpu',
      display_order: thematicAreas.length + 1,
      is_active: true
    });
    setModalOpen(true);
  }

  function handleOpenEdit(area: ThematicArea) {
    setEditingArea(area);
    setFormData({
      name: area.name,
      slug: area.slug,
      definition: area.definition,
      description: area.description || '',
      icon: area.icon || 'Cpu',
      display_order: area.display_order,
      is_active: area.is_active
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      if (editingArea) {
        await api.updateAdminThematicArea(editingArea.id, formData);
        setSuccess(`Thematic area "${formData.name}" updated successfully.`);
      } else {
        await api.createAdminThematicArea(formData);
        setSuccess(`Thematic area "${formData.name}" created successfully.`);
      }
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Operation failed. Please review your input.');
    }
  }

  async function handleToggleStatus(area: ThematicArea) {
    setError(null);
    setSuccess(null);
    try {
      await api.toggleAdminThematicAreaStatus(area.id);
      setSuccess(`Status of "${area.name}" toggled.`);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to toggle status.');
    }
  }

  async function handleDelete(area: ThematicArea) {
    if (!window.confirm(`Are you sure you want to delete "${area.name}"? This action cannot be undone.`)) {
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await api.deleteAdminThematicArea(area.id);
      setSuccess(`Thematic area "${area.name}" deleted.`);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete thematic area.');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Layers className="w-6 h-6 text-gold-600" />
            Thematic Area Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Article 4 Official Thematic Areas, Authoritative Definitions, and Administrative Controls.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900 hover:bg-navy-950 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Add Thematic Area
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
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Thematic Areas Table / Cards */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse h-32"></div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Order</th>
                  <th className="px-6 py-3.5">Thematic Area</th>
                  <th className="px-6 py-3.5">Official Definition</th>
                  <th className="px-6 py-3.5 text-center">Focus Areas</th>
                  <th className="px-6 py-3.5 text-center">Programmes</th>
                  <th className="px-6 py-3.5 text-center">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {thematicAreas.map((area) => (
                  <tr key={area.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-400">
                      #{area.display_order}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-navy-950 text-sm">{area.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">/{area.slug}</div>
                    </td>
                    <td className="px-6 py-4 max-w-md">
                      <p className="line-clamp-2 text-slate-600 text-[11px] leading-relaxed">
                        {area.definition}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-slate-100 font-bold text-[11px] text-slate-700">
                        {area.focus_areas_count ?? (area.focus_areas?.length || 0)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-navy-50 font-bold text-[11px] text-navy-800">
                        {area.programmes_count ?? (area.programmes?.length || 0)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          area.is_active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {area.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleStatus(area)}
                        title={area.is_active ? 'Deactivate' : 'Activate'}
                        className="p-1.5 text-slate-500 hover:text-navy-950 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        {area.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-emerald-600" />}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(area)}
                        title="Edit Thematic Area"
                        className="p-1.5 text-slate-500 hover:text-navy-950 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(area)}
                        title="Delete (if empty)"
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
                {editingArea ? 'Edit Thematic Area' : 'Create Thematic Area'}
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
                  Official Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Technology and Society"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  URL Slug (Leave blank to generate from name)
                </label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="e.g., technology-and-society"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Authoritative Definition (Unabridged) *
                </label>
                <textarea
                  required
                  rows={5}
                  value={formData.definition}
                  onChange={(e) => setFormData({ ...formData, definition: e.target.value })}
                  placeholder="Full official definition as codified in Article 4..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs leading-relaxed"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Do not shorten official definitions in the database.
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Short Introductory Description
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="One sentence summary for landing teasers..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Icon</label>
                  <select
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-900 text-xs"
                  >
                    <option value="Cpu">Cpu (Technology)</option>
                    <option value="ShieldCheck">ShieldCheck (Governance)</option>
                    <option value="Landmark">Landmark (Culture)</option>
                  </select>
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
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="is_active_toggle"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="rounded border-slate-300 text-navy-900 focus:ring-navy-900"
                />
                <label htmlFor="is_active_toggle" className="font-bold text-slate-700">
                  Visible & Active on Public Portal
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
                  Save Thematic Area
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

