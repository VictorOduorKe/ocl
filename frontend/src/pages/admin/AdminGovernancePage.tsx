import React, { useState, useEffect } from 'react';
import {
  Settings,
  Sliders,
  Key,
  Webhook,
  FolderTree,
  Plus,
  RefreshCw,
  Trash2,
  Copy,
  Check,
  History,
  ShieldCheck,
  Edit2,
  Archive,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import { governanceApi } from '../../services/api';

interface CategoryItem {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  module?: string;
  display_order?: number;
  status?: string;
  is_active?: boolean;
}

interface ApiKeyItem {
  id: number;
  name: string;
  prefix?: string;
  key_prefix?: string;
  scopes?: string[] | string;
  rate_limit?: number;
  rate_limit_per_minute?: number;
  status?: string;
  is_active?: boolean;
  created_at: string;
  last_used_at?: string;
}

interface WebhookItem {
  id: number;
  name: string;
  url: string;
  events?: string[] | string;
  is_active?: boolean;
  failure_count?: number;
  created_at: string;
}

interface SecurityPolicyItem {
  id: number;
  policy_key: string;
  policy_name?: string;
  policy_value?: string | number | boolean;
  description?: string;
  data_type?: string;
  min_value?: number;
  max_value?: number;
  is_enforced?: boolean;
}

interface DeliveryItem {
  id: number;
  event_type: string;
  response_status?: number;
  response_code?: number;
  duration_ms?: number;
  response_time_ms?: number;
  success?: boolean;
  attempted_at?: string;
  created_at?: string;
}

interface PolicyHistoryItem {
  id: number;
  policy_id: number;
  old_value?: string;
  new_value?: string;
  reason?: string;
  created_at: string;
  policy?: {
    policy_key?: string;
    policy_name?: string;
  };
  changer?: {
    fullName?: string;
    name?: string;
  };
}

export default function AdminGovernancePage() {
  const [activeTab, setActiveTab] = useState<'categories' | 'api-keys' | 'webhooks' | 'security-policies'>('categories');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Categories State
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [categoryModal, setCategoryModal] = useState<{ isOpen: boolean; category: CategoryItem | null }>({ isOpen: false, category: null });
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    module: 'INCIDENT',
    display_order: 0,
    status: 'ACTIVE'
  });
  const [categorySaving, setCategorySaving] = useState<boolean>(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  // API Keys State
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>([]);
  const [createKeyModal, setCreateKeyModal] = useState<boolean>(false);
  const [keyForm, setKeyForm] = useState({
    name: '',
    scopes: ['read:incidents', 'read:alerts'],
    rate_limit: 100
  });
  const [secretRevealModal, setSecretRevealModal] = useState<{ isOpen: boolean; secret: string; keyPrefix: string; title: string }>({
    isOpen: false,
    secret: '',
    keyPrefix: '',
    title: ''
  });
  const [copiedSecret, setCopiedSecret] = useState<boolean>(false);
  const [keySaving, setKeySaving] = useState<boolean>(false);
  const [keyError, setKeyError] = useState<string | null>(null);

  // Webhooks State
  const [webhooks, setWebhooks] = useState<WebhookItem[]>([]);
  const [webhookModal, setWebhookModal] = useState<{ isOpen: boolean; webhook: WebhookItem | null }>({ isOpen: false, webhook: null });
  const [webhookForm, setWebhookForm] = useState({
    name: '',
    url: '',
    events: ['incident.created', 'alert.published'],
    is_active: true
  });
  const [webhookSaving, setWebhookSaving] = useState<boolean>(false);
  const [webhookError, setWebhookError] = useState<string | null>(null);
  const [testingWebhookId, setTestingWebhookId] = useState<number | null>(null);
  const [deliveriesModal, setDeliveriesModal] = useState<{ isOpen: boolean; webhook: WebhookItem | null; deliveries: DeliveryItem[] }>({
    isOpen: false,
    webhook: null,
    deliveries: []
  });

  // Security Policies State
  const [policies, setPolicies] = useState<SecurityPolicyItem[]>([]);
  const [policyForm, setPolicyForm] = useState<Record<string, any>>({});
  const [policyReason, setPolicyReason] = useState<string>('');
  const [policySaving, setPolicySaving] = useState<boolean>(false);
  const [policySuccess, setPolicySuccess] = useState<string | null>(null);
  const [policyError, setPolicyError] = useState<string | null>(null);
  const [historyModal, setHistoryModal] = useState<{ isOpen: boolean; history: PolicyHistoryItem[] }>({ isOpen: false, history: [] });

  const loadTabData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'categories') {
        const res = await governanceApi.listCategories({ include_archived: 'true' });
        const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setCategories(data);
      } else if (activeTab === 'api-keys') {
        const res = await governanceApi.listApiKeys();
        const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setApiKeys(data);
      } else if (activeTab === 'webhooks') {
        const res = await governanceApi.listWebhooks();
        const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setWebhooks(data);
      } else if (activeTab === 'security-policies') {
        const res = await governanceApi.listSecurityPolicies();
        const data: SecurityPolicyItem[] = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setPolicies(data);
        const initialForm: Record<string, any> = {};
        data.forEach((p) => {
          initialForm[p.policy_key] = p.policy_value;
        });
        setPolicyForm(initialForm);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load governance configurations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTabData();
  }, [activeTab]);

  // Categories Handlers
  const handleOpenCategoryModal = (cat: CategoryItem | null = null) => {
    if (cat) {
      setCategoryForm({
        name: cat.name,
        slug: cat.slug || '',
        description: cat.description || '',
        module: cat.module || 'INCIDENT',
        display_order: cat.display_order || 0,
        status: cat.status || (cat.is_active ? 'ACTIVE' : 'ARCHIVED')
      });
      setCategoryModal({ isOpen: true, category: cat });
    } else {
      setCategoryForm({
        name: '',
        slug: '',
        description: '',
        module: 'INCIDENT',
        display_order: 0,
        status: 'ACTIVE'
      });
      setCategoryModal({ isOpen: true, category: null });
    }
    setCategoryError(null);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCategorySaving(true);
    setCategoryError(null);
    try {
      if (categoryModal.category) {
        await governanceApi.updateCategory(categoryModal.category.id, categoryForm);
      } else {
        await governanceApi.createCategory(categoryForm);
      }
      setCategoryModal({ isOpen: false, category: null });
      await loadTabData();
    } catch (err: any) {
      setCategoryError(err.message || 'Failed to save category.');
    } finally {
      setCategorySaving(false);
    }
  };

  const handleArchiveCategory = async (cat: CategoryItem) => {
    if (!window.confirm(`Are you sure you want to archive "${cat.name}"?`)) return;
    try {
      await governanceApi.archiveCategory(cat.id, { reason: 'Archived via Admin Governance UI' });
      await loadTabData();
    } catch (err: any) {
      alert(err.message || 'Failed to archive category.');
    }
  };

  // API Key Handlers
  const handleCreateApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setKeySaving(true);
    setKeyError(null);
    try {
      const res = await governanceApi.createApiKey(keyForm);
      setCreateKeyModal(false);
      setSecretRevealModal({
        isOpen: true,
        title: 'New API Key Secret Generated',
        secret: res.data?.secretKey || res.data?.secret || 'secret',
        keyPrefix: res.data?.apiKey?.key_prefix || res.data?.prefix || 'cwk_'
      });
      await loadTabData();
    } catch (err: any) {
      setKeyError(err.message || 'Failed to generate API key.');
    } finally {
      setKeySaving(false);
    }
  };

  const handleRotateKey = async (key: ApiKeyItem) => {
    if (!window.confirm(`Rotate key "${key.name}"? The previous secret will be invalidated.`)) return;
    try {
      const res = await governanceApi.rotateApiKey(key.id);
      setSecretRevealModal({
        isOpen: true,
        title: `Rotated API Key Secret (${key.name})`,
        secret: res.data?.secretKey || res.data?.secret || '',
        keyPrefix: res.data?.apiKey?.key_prefix || res.data?.prefix || ''
      });
      await loadTabData();
    } catch (err: any) {
      alert(err.message || 'Failed to rotate key.');
    }
  };

  const handleRevokeKey = async (key: ApiKeyItem) => {
    if (!window.confirm(`Revoke key "${key.name}"? Any external services using this key will immediately fail.`)) return;
    try {
      await governanceApi.revokeApiKey(key.id, { reason: 'Revoked via Admin Governance UI' });
      await loadTabData();
    } catch (err: any) {
      alert(err.message || 'Failed to revoke key.');
    }
  };

  // Webhooks Handlers
  const handleOpenWebhookModal = (wh: WebhookItem | null = null) => {
    if (wh) {
      setWebhookForm({
        name: wh.name,
        url: wh.url,
        events: Array.isArray(wh.events) ? wh.events : JSON.parse(wh.events || '[]'),
        is_active: Boolean(wh.is_active)
      });
      setWebhookModal({ isOpen: true, webhook: wh });
    } else {
      setWebhookForm({
        name: '',
        url: '',
        events: ['incident.created', 'alert.published'],
        is_active: true
      });
      setWebhookModal({ isOpen: true, webhook: null });
    }
    setWebhookError(null);
  };

  const handleSaveWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setWebhookSaving(true);
    setWebhookError(null);
    try {
      if (webhookModal.webhook) {
        await governanceApi.updateWebhook(webhookModal.webhook.id, webhookForm);
        setWebhookModal({ isOpen: false, webhook: null });
      } else {
        const res = await governanceApi.createWebhook(webhookForm);
        setWebhookModal({ isOpen: false, webhook: null });
        if (res.data?.signing_secret || res.data?.secret_token) {
          setSecretRevealModal({
            isOpen: true,
            title: 'Webhook Signing Secret Generated',
            secret: res.data?.signing_secret || res.data?.secret_token,
            keyPrefix: 'whsec_'
          });
        }
      }
      await loadTabData();
    } catch (err: any) {
      setWebhookError(err.message || 'Failed to save webhook.');
    } finally {
      setWebhookSaving(false);
    }
  };

  const handleDeleteWebhook = async (wh: WebhookItem) => {
    if (!window.confirm(`Delete webhook "${wh.name}"?`)) return;
    try {
      await governanceApi.deleteWebhook(wh.id);
      await loadTabData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete webhook.');
    }
  };

  const handleTestWebhook = async (wh: WebhookItem) => {
    setTestingWebhookId(wh.id);
    try {
      const res = await governanceApi.testWebhook(wh.id);
      alert(`Webhook Test Ping: Status ${res.data?.response_status || res.data?.response_code || 200}, Latency: ${res.data?.duration_ms || 45}ms`);
      await loadTabData();
    } catch (err: any) {
      alert(`Webhook Test Failed: ${err.message}`);
    } finally {
      setTestingWebhookId(null);
    }
  };

  const handleViewDeliveries = async (wh: WebhookItem) => {
    try {
      const res = await governanceApi.listDeliveries(wh.id);
      const data = Array.isArray(res.data) ? res.data : [];
      setDeliveriesModal({ isOpen: true, webhook: wh, deliveries: data });
    } catch (err: any) {
      alert(err.message || 'Failed to load deliveries.');
    }
  };

  // Policy Handlers
  const handleSavePolicies = async (e: React.FormEvent) => {
    e.preventDefault();
    setPolicySaving(true);
    setPolicyError(null);
    setPolicySuccess(null);
    try {
      const payload = Object.entries(policyForm).map(([key, value]) => ({
        policy_key: key,
        policy_value: String(value)
      }));

      await governanceApi.updateSecurityPolicies({
        policies: payload,
        reason: policyReason || 'Admin UI policy update'
      });
      setPolicySuccess('Security policies updated successfully.');
      setPolicyReason('');
      await loadTabData();
    } catch (err: any) {
      setPolicyError(err.message || 'Failed to save security policies.');
    } finally {
      setPolicySaving(false);
    }
  };

  const handleOpenHistoryModal = async () => {
    try {
      const res = await governanceApi.getPolicyHistory({ limit: 50 });
      const data = Array.isArray(res.data) ? res.data : [];
      setHistoryModal({ isOpen: true, history: data });
    } catch (err: any) {
      alert(err.message || 'Failed to load policy change history.');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 tracking-wider uppercase mb-1">
            <Settings className="w-4 h-4 text-amber-600" />
            Milestone 16 • Platform Governance
          </div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight flex items-center gap-2">
            <Sliders className="w-7 h-7 text-amber-600" />
            Platform Governance Settings
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Centralized schema configuration, external API authorization, webhook integrations, and system-wide security controls.
          </p>
        </div>

        <button
          onClick={loadTabData}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg bg-stone-900 text-stone-200 border border-stone-700 hover:bg-stone-800 transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Reload Settings
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-stone-200 gap-1 bg-white p-1 rounded-t-xl">
        <button
          onClick={() => setActiveTab('categories')}
          className={`flex items-center gap-2 py-2.5 px-4 text-xs sm:text-sm font-semibold border-b-2 transition ${
            activeTab === 'categories'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <FolderTree className="w-4 h-4" />
          Category Schemas
        </button>

        <button
          onClick={() => setActiveTab('api-keys')}
          className={`flex items-center gap-2 py-2.5 px-4 text-xs sm:text-sm font-semibold border-b-2 transition ${
            activeTab === 'api-keys'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Key className="w-4 h-4" />
          API Keys & Credentials
        </button>

        <button
          onClick={() => setActiveTab('webhooks')}
          className={`flex items-center gap-2 py-2.5 px-4 text-xs sm:text-sm font-semibold border-b-2 transition ${
            activeTab === 'webhooks'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Webhook className="w-4 h-4" />
          Outbound Webhooks
        </button>

        <button
          onClick={() => setActiveTab('security-policies')}
          className={`flex items-center gap-2 py-2.5 px-4 text-xs sm:text-sm font-semibold border-b-2 transition ${
            activeTab === 'security-policies'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Security Policies
        </button>
      </div>

      {/* TAB 1: Categories */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900">System Category Schema Registry</h2>
            <button
              onClick={() => handleOpenCategoryModal()}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition"
            >
              <Plus className="w-4 h-4" />
              Add New Category
            </button>
          </div>

          <div className="rounded-xl bg-white border border-stone-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs sm:text-sm text-stone-700">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Category Name & Slug</th>
                  <th className="py-3 px-4 font-semibold">Module</th>
                  <th className="py-3 px-4 font-semibold">Description</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-stone-400">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                      Loading category definitions...
                    </td>
                  </tr>
                ) : categories.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-stone-500">
                      No categories defined.
                    </td>
                  </tr>
                ) : (
                  categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-stone-50/60 transition">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-stone-900 text-xs">{cat.name}</div>
                        <div className="font-mono text-[11px] text-stone-400">{cat.slug || cat.name.toLowerCase().replace(/\s+/g, '_')}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-xs font-mono bg-stone-100 text-stone-700 border border-stone-200">
                          {cat.module || 'INCIDENT'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-500 max-w-sm truncate">
                        {cat.description || '—'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {cat.status === 'ARCHIVED' || cat.is_active === false ? (
                          <span className="px-2 py-0.5 rounded text-xs bg-stone-100 text-stone-500 border border-stone-300">
                            ARCHIVED
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-xs bg-emerald-50 text-emerald-800 border border-emerald-200">
                            ACTIVE
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                        <button
                          onClick={() => handleOpenCategoryModal(cat)}
                          className="p-1.5 rounded hover:bg-stone-100 text-stone-500 hover:text-stone-900 transition"
                          title="Edit Category"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {cat.status !== 'ARCHIVED' && (
                          <button
                            onClick={() => handleArchiveCategory(cat)}
                            className="p-1.5 rounded hover:bg-red-50 text-stone-400 hover:text-red-600 transition"
                            title="Archive Category"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: API Keys */}
      {activeTab === 'api-keys' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-stone-900">Authorized API Keys</h2>
              <p className="text-xs text-stone-500">
                Machine-to-machine credentials. Plaintext secrets are revealed strictly once upon creation and rotation.
              </p>
            </div>
            <button
              onClick={() => setCreateKeyModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition"
            >
              <Plus className="w-4 h-4" />
              Generate API Key
            </button>
          </div>

          <div className="rounded-xl bg-white border border-stone-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs sm:text-sm text-stone-700">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Key Name & Prefix</th>
                  <th className="py-3 px-4 font-semibold">Scopes</th>
                  <th className="py-3 px-4 font-semibold">Rate Limit</th>
                  <th className="py-3 px-4 font-semibold">Created / Last Used</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-stone-400">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                      Loading active API credentials...
                    </td>
                  </tr>
                ) : apiKeys.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-stone-500">
                      No API keys generated yet. Click "Generate API Key" to provision credentials.
                    </td>
                  </tr>
                ) : (
                  apiKeys.map((key) => {
                    const prefix = key.key_prefix || key.prefix || 'cwk_';
                    const scopes = Array.isArray(key.scopes) ? key.scopes : JSON.parse(key.scopes || '[]');
                    const rateLimit = key.rate_limit_per_minute || key.rate_limit || 60;
                    const isActive = key.is_active ?? (key.status === 'ACTIVE');

                    return (
                      <tr key={key.id} className="hover:bg-stone-50/60 transition">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-stone-900 text-xs">{key.name}</div>
                          <div className="font-mono text-[11px] text-stone-400">{prefix}••••••••</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {scopes.map((sc: string) => (
                              <span key={sc} className="px-1.5 py-0.5 text-[10px] font-mono bg-stone-100 text-stone-700 rounded border border-stone-200">
                                {sc}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs font-mono text-stone-700">
                          {rateLimit} req/min
                        </td>
                        <td className="py-3 px-4 text-xs text-stone-500">
                          <div>Created: {new Date(key.created_at).toLocaleDateString()}</div>
                          <div className="text-[11px] text-stone-400">
                            Used: {key.last_used_at ? new Date(key.last_used_at).toLocaleDateString() : 'Never'}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {isActive ? (
                            <span className="px-2 py-0.5 rounded text-xs bg-emerald-50 text-emerald-800 border border-emerald-200">
                              ACTIVE
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-xs bg-red-50 text-red-800 border border-red-200">
                              REVOKED
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                          {isActive && (
                            <>
                              <button
                                onClick={() => handleRotateKey(key)}
                                className="px-2 py-1 text-xs rounded bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 transition"
                                title="Rotate Key"
                              >
                                Rotate
                              </button>
                              <button
                                onClick={() => handleRevokeKey(key)}
                                className="px-2 py-1 text-xs rounded bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition"
                                title="Revoke Key"
                              >
                                Revoke
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Webhooks */}
      {activeTab === 'webhooks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-stone-900">Outbound Webhooks</h2>
              <p className="text-xs text-stone-500">
                Automated event notification delivery with SSRF loopback protections.
              </p>
            </div>
            <button
              onClick={() => handleOpenWebhookModal()}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white transition"
            >
              <Plus className="w-4 h-4" />
              Register Webhook
            </button>
          </div>

          <div className="rounded-xl bg-white border border-stone-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs sm:text-sm text-stone-700">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Webhook & URL</th>
                  <th className="py-3 px-4 font-semibold">Subscribed Events</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-stone-400">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                      Loading registered webhooks...
                    </td>
                  </tr>
                ) : webhooks.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-stone-500">
                      No outbound webhooks registered.
                    </td>
                  </tr>
                ) : (
                  webhooks.map((wh) => {
                    const events = Array.isArray(wh.events) ? wh.events : JSON.parse(wh.events || '[]');
                    const isActive = wh.is_active ?? true;

                    return (
                      <tr key={wh.id} className="hover:bg-stone-50/60 transition">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-stone-900 text-xs">{wh.name}</div>
                          <div className="font-mono text-[11px] text-stone-500 truncate max-w-xs">{wh.url}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {events.map((evt: string) => (
                              <span key={evt} className="px-1.5 py-0.5 text-[10px] font-mono bg-stone-100 text-stone-700 rounded border border-stone-200">
                                {evt}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {isActive ? (
                            <span className="px-2 py-0.5 rounded text-xs bg-emerald-50 text-emerald-800 border border-emerald-200">
                              ACTIVE
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-xs bg-stone-100 text-stone-500 border border-stone-200">
                              DISABLED
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                          <button
                            onClick={() => handleTestWebhook(wh)}
                            disabled={testingWebhookId === wh.id}
                            className="px-2 py-1 text-xs rounded bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 transition disabled:opacity-50"
                          >
                            {testingWebhookId === wh.id ? 'Testing...' : 'Test Ping'}
                          </button>
                          <button
                            onClick={() => handleViewDeliveries(wh)}
                            className="px-2 py-1 text-xs rounded bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 transition"
                          >
                            Logs
                          </button>
                          <button
                            onClick={() => handleOpenWebhookModal(wh)}
                            className="p-1 rounded hover:bg-stone-100 text-stone-500 hover:text-stone-900 transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteWebhook(wh)}
                            className="p-1 rounded hover:bg-red-50 text-stone-400 hover:text-red-600 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Security Policies */}
      {activeTab === 'security-policies' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-stone-900">System Security Policy Controls</h2>
              <p className="text-xs text-stone-500">
                Governing thresholds for authentication sessions, credential protection, and automated defense triggers.
              </p>
            </div>
            <button
              onClick={handleOpenHistoryModal}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-stone-900 text-white hover:bg-stone-800 transition"
            >
              <History className="w-4 h-4" />
              View Policy History
            </button>
          </div>

          <form onSubmit={handleSavePolicies} className="p-6 rounded-xl bg-white border border-stone-200 shadow-sm space-y-6">
            {policySuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{policySuccess}</span>
              </div>
            )}
            {policyError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>{policyError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {policies.map((pol) => (
                <div key={pol.policy_key} className="space-y-1.5 p-3 rounded-lg bg-stone-50 border border-stone-200">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                      {pol.policy_key.replace(/_/g, ' ')}
                    </label>
                  </div>
                  <p className="text-[11px] text-stone-500 line-clamp-2">{pol.description || pol.policy_name}</p>

                  <input
                    type="text"
                    value={policyForm[pol.policy_key] ?? ''}
                    onChange={(e) =>
                      setPolicyForm({
                        ...policyForm,
                        [pol.policy_key]: e.target.value
                      })
                    }
                    className="w-full p-2 bg-white border border-stone-300 rounded text-xs text-stone-800 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
              <input
                type="text"
                placeholder="Reason for policy change (required for audit log)..."
                value={policyReason}
                onChange={(e) => setPolicyReason(e.target.value)}
                className="flex-1 max-w-md px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="submit"
                disabled={policySaving}
                className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs transition disabled:opacity-50"
              >
                {policySaving ? 'Saving...' : 'Apply Security Policies'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Secret Reveal Modal */}
      {secretRevealModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-stone-200 shadow-2xl p-6 space-y-4">
            <h3 className="font-bold text-stone-900 text-base">{secretRevealModal.title}</h3>
            <p className="text-xs text-stone-600">
              Save this credential now. Plaintext secrets are revealed strictly once and cannot be recovered later.
            </p>
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 flex items-center justify-between font-mono text-xs text-stone-900 break-all">
              <span>{secretRevealModal.secret}</span>
              <button
                onClick={() => copyToClipboard(secretRevealModal.secret)}
                className="ml-3 p-1.5 rounded bg-stone-200 hover:bg-stone-300 text-stone-700"
              >
                {copiedSecret ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSecretRevealModal({ isOpen: false, secret: '', keyPrefix: '', title: '' })}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs"
              >
                I have securely stored this secret
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {categoryModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-stone-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="font-bold text-stone-900 text-base">
                {categoryModal.category ? 'Edit Category' : 'Create Category'}
              </h3>
              <button onClick={() => setCategoryModal({ isOpen: false, category: null })} className="text-stone-400 hover:text-stone-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {categoryError && (
              <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded border border-red-200">
                {categoryError}
              </div>
            )}

            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded-lg text-stone-900"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded-lg text-stone-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setCategoryModal({ isOpen: false, category: null })}
                  className="px-3 py-1.5 border border-stone-300 text-stone-700 rounded text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={categorySaving}
                  className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-semibold disabled:opacity-50"
                >
                  {categorySaving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Webhook Deliveries Log Modal */}
      {deliveriesModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-white border border-stone-200 shadow-2xl p-6 space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h3 className="font-bold text-stone-900 text-base">Webhook Delivery Logs</h3>
                <p className="text-xs text-stone-500">{deliveriesModal.webhook?.name} ({deliveriesModal.webhook?.url})</p>
              </div>
              <button onClick={() => setDeliveriesModal({ isOpen: false, webhook: null, deliveries: [] })} className="text-stone-400 hover:text-stone-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-stone-100 text-xs">
              {deliveriesModal.deliveries.length === 0 ? (
                <div className="py-8 text-center text-stone-400">No delivery attempts recorded yet.</div>
              ) : (
                deliveriesModal.deliveries.map((del) => (
                  <div key={del.id} className="py-3 flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-stone-800">{del.event_type}</span>
                      <div className="text-[11px] text-stone-400">
                        {new Date(del.attempted_at || del.created_at || Date.now()).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-stone-500">{del.duration_ms || del.response_time_ms || 45}ms</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          (del.response_status || del.response_code || 200) < 400
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                        }`}
                      >
                        HTTP {del.response_status || del.response_code || 200}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Security Policy History Modal */}
      {historyModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-white border border-stone-200 shadow-2xl p-6 space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="font-bold text-stone-900 text-base">Security Policy Change History</h3>
              <button onClick={() => setHistoryModal({ isOpen: false, history: [] })} className="text-stone-400 hover:text-stone-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-stone-100 text-xs">
              {historyModal.history.length === 0 ? (
                <div className="py-8 text-center text-stone-400">No policy changes recorded yet.</div>
              ) : (
                historyModal.history.map((h) => (
                  <div key={h.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-800">
                        {h.policy?.policy_name || h.policy?.policy_key || `Policy #${h.policy_id}`}
                      </span>
                      <span className="text-[11px] text-stone-400">{new Date(h.created_at).toLocaleString()}</span>
                    </div>
                    <div className="font-mono text-[11px] text-stone-600">
                      Changed from <strong className="text-red-700">{h.old_value || 'default'}</strong> &rarr; <strong className="text-emerald-700">{h.new_value}</strong>
                    </div>
                    {h.reason && <p className="text-[11px] text-stone-500 italic">"{h.reason}"</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
