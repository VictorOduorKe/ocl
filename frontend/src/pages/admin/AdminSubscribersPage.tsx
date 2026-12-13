import React, { useEffect, useState } from 'react';
import { adminSubscriberApi } from '../../services/api';
import { EmailSubscriber, SubscriptionCategory } from '../../types';
import {
  Send,
  Download,
  Filter,
  Search,
  CheckCircle2,
  AlertCircle,
  Trash2,
  UserCheck,
  UserX,
  Mail,
  Layers,
  Plus,
  Power,
  X,
  Save
} from 'lucide-react';

export default function AdminSubscribersPage() {
  const [subscribers, setSubscribers] = useState<EmailSubscriber[]>([]);
  const [categories, setCategories] = useState<SubscriptionCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'subscribers' | 'categories'>('subscribers');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [exporting, setExporting] = useState(false);

  // Category Modal State
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  useEffect(() => {
    loadSubscribers();
    loadCategories();
  }, [statusFilter, categoryFilter]);

  const loadSubscribers = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;

      const res = await adminSubscriberApi.getSubscribers(params);
      const items = res?.data?.data || res?.data || res || [];
      setSubscribers(Array.isArray(items) ? items : []);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to load subscribers.'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await adminSubscriberApi.getCategories();
      setCategories(res?.data || res || []);
    } catch (err) {}
  };

  const handleExportCSV = async () => {
    try {
      setExporting(true);
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;

      const response = await adminSubscriberApi.exportSubscribers(params);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `subscribers_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      setFeedback({ type: 'success', message: 'Subscribers exported to CSV successfully.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: 'Failed to export subscribers.' });
    } finally {
      setExporting(false);
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await adminSubscriberApi.updateSubscriberStatus(id, status);
      setSubscribers((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: status as any } : s))
      );
      setFeedback({ type: 'success', message: `Subscriber marked as ${status}.` });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to update status.' });
    }
  };

  const handleDeleteSubscriber = async (id: number) => {
    if (!window.confirm('Are you sure you want to completely remove this subscriber?')) {
      return;
    }

    try {
      await adminSubscriberApi.deleteSubscriber(id);
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      setFeedback({ type: 'success', message: 'Subscriber deleted.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to delete subscriber.' });
    }
  };

  const handleToggleCategoryStatus = async (id: number) => {
    try {
      await adminSubscriberApi.toggleCategoryStatus(id);
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, is_active: !c.is_active } : c))
      );
      setFeedback({ type: 'success', message: 'Category status toggled.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to toggle category.' });
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      await adminSubscriberApi.createCategory({
        name: newCatName,
        slug: newCatSlug || newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: newCatDesc,
        display_order: categories.length + 1,
        is_active: true
      });
      setFeedback({ type: 'success', message: 'Subscription category created.' });
      setCatModalOpen(false);
      setNewCatName('');
      setNewCatSlug('');
      setNewCatDesc('');
      loadCategories();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || err.data?.message || 'Failed to create category.'
      });
    } finally {
      setSavingCat(false);
    }
  };

  const filteredSubscribers = subscribers.filter((s) => {
    if (!searchTerm) return true;
    return s.email.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-100 text-gold-900 border border-gold-300 text-xs font-bold mb-2">
            <Send className="w-3.5 h-3.5 text-gold-700" />
            Public Email Engagement
          </div>
          <h1 className="text-2xl font-extrabold text-navy-950">
            Email Subscribers & Alert Channels
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage opt-in citizen subscribers, category preferences, suppressions, and data exports.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            disabled={exporting || subscribers.length === 0}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
          {activeTab === 'categories' && (
            <button
              onClick={() => setCatModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs transition-colors flex items-center gap-1.5 border-b-2 border-gold-500 shadow-xs"
            >
              <Plus className="w-4 h-4 text-gold-400" />
              <span>New Category</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4 text-sm font-bold">
        <button
          onClick={() => setActiveTab('subscribers')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'subscribers'
              ? 'border-gold-500 text-navy-950'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Subscribers ({subscribers.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'categories'
              ? 'border-gold-500 text-navy-950'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Alert Categories ({categories.length})</span>
        </button>
      </div>

      {activeTab === 'subscribers' ? (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search subscribers by email..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-navy-900/20"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white text-slate-700"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="PENDING_VERIFICATION">Pending Verification</option>
                <option value="UNSUBSCRIBED">Unsubscribed</option>
                <option value="BOUNCED">Bounced</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white text-slate-700"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Subscribers Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {loading ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent animate-spin rounded-full mx-auto" />
                <p className="text-sm text-slate-500">Loading subscriber lists...</p>
              </div>
            ) : filteredSubscribers.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Mail className="w-12 h-12 text-slate-300 mx-auto" />
                <p className="text-base font-bold text-slate-700">No subscribers found.</p>
                <p className="text-xs text-slate-500">
                  Citizens who opt in to newsletters will appear here after confirmation.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-3.5 px-4">Subscriber Email</th>
                      <th className="py-3.5 px-4 text-center">Status</th>
                      <th className="py-3.5 px-4">Active Subscribed Categories</th>
                      <th className="py-3.5 px-4">Verified Date</th>
                      <th className="py-3.5 px-4">Joined Date</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSubscribers.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-navy-950">{sub.email}</td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              sub.status === 'ACTIVE'
                                ? 'bg-emerald-100 text-emerald-800'
                                : sub.status === 'PENDING_VERIFICATION'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {sub.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1 max-w-sm">
                            {sub.categories && sub.categories.length > 0 ? (
                              sub.categories.map((c) => (
                                <span
                                  key={c.id}
                                  className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px]"
                                >
                                  {c.name}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 italic text-[11px]">
                                None selected
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[11px] text-slate-500 whitespace-nowrap">
                          {sub.verified_at
                            ? new Date(sub.verified_at).toLocaleDateString()
                            : 'Pending'}
                        </td>
                        <td className="py-3.5 px-4 text-[11px] text-slate-500 whitespace-nowrap">
                          {new Date(sub.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {sub.status === 'ACTIVE' ? (
                              <button
                                onClick={() => handleStatusChange(sub.id, 'UNSUBSCRIBED')}
                                className="px-2 py-1 rounded bg-amber-50 text-amber-700 hover:bg-amber-100 font-semibold text-[11px] transition-colors"
                                title="Suppress subscriber"
                              >
                                Suppress
                              </button>
                            ) : (
                              <button
                                onClick={() => handleStatusChange(sub.id, 'ACTIVE')}
                                className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-[11px] transition-colors"
                                title="Activate subscriber"
                              >
                                Activate
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteSubscriber(sub.id)}
                              className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Delete record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Categories Tab */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-navy-950">Active Subscription Topics</h3>
              <p className="text-xs text-slate-500">
                Categories presented to citizens on the footer subscription form and preference centre.
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-navy-950">{cat.name}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px]">
                      {cat.slug}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        cat.is_active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {cat.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{cat.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleCategoryStatus(cat.id)}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors text-xs font-semibold flex items-center gap-1"
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{cat.is_active ? 'Disable' : 'Enable'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Category Modal */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden animate-fadeIn">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-base font-bold text-navy-950 flex items-center gap-2">
                <Layers className="w-4 h-4 text-gold-600" />
                <span>Create Subscription Category</span>
              </h3>
              <button
                onClick={() => setCatModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Climate & Environmental Alerts"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Slug (Optional)
                </label>
                <input
                  type="text"
                  value={newCatSlug}
                  onChange={(e) => setNewCatSlug(e.target.value)}
                  placeholder="e.g. climate-and-environmental-alerts"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Brief description of the topics covered by this category..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCatModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-950 text-white text-xs font-bold flex items-center gap-1.5 border-b-2 border-gold-500 shadow-xs disabled:opacity-50"
                >
                  {savingCat ? <span className="animate-spin">↻</span> : <Save className="w-3.5 h-3.5 text-gold-400" />}
                  <span>Save Category</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

