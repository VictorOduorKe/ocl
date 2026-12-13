import React, { useEffect, useState } from 'react';
import { adminContactApi } from '../../services/api';
import { SocialMediaAccount } from '../../types';
import SocialMediaIcon from '../../components/common/SocialMediaIcon';
import {
  Share2,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Power,
  X,
  Save,
  Globe
} from 'lucide-react';

const SUPPORTED_PLATFORMS = [
  { value: 'x', label: 'X (formerly Twitter)' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'whatsapp', label: 'WhatsApp Channel' },
  { value: 'telegram', label: 'Telegram Channel' },
  { value: 'threads', label: 'Threads' },
  { value: 'pinterest', label: 'Pinterest' },
  { value: 'github', label: 'GitHub' }
];

type SocialMediaAccountResponse = Omit<SocialMediaAccount, 'platform_label' | 'account_url'> & {
  label?: string;
  url?: string;
  platform_label?: string;
  account_url?: string;
};

function normalizeSocialMediaAccount(account: SocialMediaAccountResponse): SocialMediaAccount {
  return {
    ...account,
    platform_label: account.platform_label ?? account.label ?? account.platform,
    account_url: account.account_url ?? account.url ?? ''
  };
}

export default function AdminSocialMediaPage() {
  const [accounts, setAccounts] = useState<SocialMediaAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    platform: 'x',
    platform_label: 'X',
    account_url: '',
    handle_or_account_name: '',
    display_order: 0,
    is_active: true
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const res = await adminContactApi.getSocialAccounts();
      setAccounts((res?.data || res || []).map(normalizeSocialMediaAccount));
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to load social accounts.'
      });
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      platform: 'x',
      platform_label: 'X',
      account_url: '',
      handle_or_account_name: '',
      display_order: accounts.length + 1,
      is_active: true
    });
    setModalOpen(true);
  };

  const openEditModal = (account: SocialMediaAccount) => {
    setEditingId(account.id);
    setFormData({
      platform: account.platform,
      platform_label: account.platform_label,
      account_url: account.account_url,
      handle_or_account_name: account.handle_or_account_name || '',
      display_order: account.display_order,
      is_active: account.is_active
    });
    setModalOpen(true);
  };

  const handlePlatformChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = e.target.value;
    const match = SUPPORTED_PLATFORMS.find((p) => p.value === selected);
    setFormData((prev) => ({
      ...prev,
      platform: selected,
      platform_label: match ? match.label : selected
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const payload = {
        platform: formData.platform,
        label: formData.platform_label,
        url: formData.account_url,
        display_order: formData.display_order,
        is_active: formData.is_active
      };

      if (editingId) {
        await adminContactApi.updateSocialAccount(editingId, payload);
        setFeedback({ type: 'success', message: 'Social media account updated successfully.' });
      } else {
        await adminContactApi.createSocialAccount(payload);
        setFeedback({ type: 'success', message: 'Social media account created successfully.' });
      }
      setModalOpen(false);
      loadAccounts();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || err.data?.message || 'Failed to save account.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (id: number) => {
    try {
      await adminContactApi.toggleSocialAccountStatus(id);
      setAccounts((prev) =>
        prev.map((acc) => (acc.id === id ? { ...acc, is_active: !acc.is_active } : acc))
      );
      setFeedback({ type: 'success', message: 'Account status updated.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to toggle status.' });
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this social media channel?')) {
      return;
    }

    try {
      await adminContactApi.deleteSocialAccount(id);
      setAccounts((prev) => prev.filter((acc) => acc.id !== id));
      setFeedback({ type: 'success', message: 'Account deleted.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to delete account.' });
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-100 text-gold-900 border border-gold-300 text-xs font-bold mb-2">
            <Share2 className="w-3.5 h-3.5 text-gold-700" />
            Social Media & Public Channels
          </div>
          <h1 className="text-2xl font-extrabold text-navy-950">
            Social Media Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage official digital channels and verified social links shown in the footer and contact pages.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-2 border-b-2 border-gold-500 shrink-0"
        >
          <Plus className="w-4 h-4 text-gold-400" />
          <span>Add Channel</span>
        </button>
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

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent animate-spin rounded-full mx-auto" />
            <p className="text-sm text-slate-500">Loading social accounts...</p>
          </div>
        ) : accounts.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <Globe className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-base font-bold text-slate-700">No social media accounts configured.</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Add your official X, TikTok, LinkedIn, YouTube, Facebook, or GitHub accounts to display on citizen interfaces.
            </p>
            <button
              onClick={openCreateModal}
              className="px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-bold hover:bg-navy-950"
            >
              Add First Account
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Platform</th>
                  <th className="py-3.5 px-4">Label & Handle</th>
                  <th className="py-3.5 px-4">Account URL</th>
                  <th className="py-3.5 px-4 text-center">Order</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-slate-100 text-slate-800">
                          <SocialMediaIcon platform={acc.platform} size={18} />
                        </div>
                        <span className="font-bold text-navy-950 capitalize">{acc.platform}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900">{acc.platform_label}</span>
                        {acc.handle_or_account_name && (
                          <span className="text-[11px] text-slate-500">
                            {acc.handle_or_account_name}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <a
                        href={acc.account_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-gold-600 hover:text-gold-700 hover:underline max-w-xs truncate"
                      >
                        <span className="truncate">{acc.account_url}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-medium">
                      {acc.display_order}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleToggleStatus(acc.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase transition-all ${
                          acc.is_active
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                        }`}
                        title="Click to toggle status"
                      >
                        <Power className="w-3 h-3" />
                        {acc.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(acc)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-navy-950 hover:bg-slate-100 transition-colors"
                          title="Edit Channel"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(acc.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                          title="Delete Channel"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Modal for Create/Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-fadeIn">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-base font-bold text-navy-950 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-gold-600" />
                {editingId ? 'Edit Social Channel' : 'Add Social Media Channel'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Social Platform <span className="text-red-500">*</span>
                </label>
                <select
                  name="platform"
                  value={formData.platform}
                  onChange={handlePlatformChange}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 bg-white"
                >
                  {SUPPORTED_PLATFORMS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Platform Display Label <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.platform_label}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, platform_label: e.target.value }))
                  }
                  placeholder="e.g. Official X Handle"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Full Account URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  required
                  value={formData.account_url}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, account_url: e.target.value }))
                  }
                  placeholder="https://x.com/CivicWatchKenya"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Handle / Account Tag (Optional)
                </label>
                <input
                  type="text"
                  value={formData.handle_or_account_name}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      handle_or_account_name: e.target.value
                    }))
                  }
                  placeholder="@CivicWatchKenya"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.display_order}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        display_order: parseInt(e.target.value) || 0
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
                  />
                </div>
                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, is_active: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-gold-600 focus:ring-gold-500 w-4 h-4"
                    />
                    <span className="text-xs font-bold text-slate-700">Active Channel</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-950 text-white text-xs font-bold flex items-center gap-1.5 border-b-2 border-gold-500 shadow-xs disabled:opacity-50"
                >
                  {submitting ? (
                    <span className="animate-spin">↻</span>
                  ) : (
                    <Save className="w-3.5 h-3.5 text-gold-400" />
                  )}
                  <span>Save Channel</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

