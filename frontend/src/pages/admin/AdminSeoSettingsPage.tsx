import React, { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Globe, Plus, Save, Search, Trash2 } from 'lucide-react';
import { adminSeoApi } from '../../services/api';
import { PublicSeoConfig, SeoFaq, SeoGlobalSettings, SeoPageMetadata } from '../../seo/types';

type SaveMessage = { type: 'success' | 'error'; text: string };

const emptySettings: SeoGlobalSettings = {
  website_name: '',
  canonical_domain: '',
  default_page_title: '',
  default_meta_description: '',
  default_social_title: '',
  default_social_description: '',
  default_social_image_url: '',
  language: 'en',
  default_indexable: true,
  default_follow: true,
  sitemap_enabled: true,
};

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string') return message;
  }
  return 'The SEO settings could not be saved.';
}

export default function AdminSeoSettingsPage() {
  const [settings, setSettings] = useState<SeoGlobalSettings>(emptySettings);
  const [pages, setPages] = useState<SeoPageMetadata[]>([]);
  const [activePageKey, setActivePageKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingGlobal, setSavingGlobal] = useState(false);
  const [savingPage, setSavingPage] = useState(false);
  const [message, setMessage] = useState<SaveMessage | null>(null);

  const activePage = pages.find((page) => page.page_key === activePageKey) ?? null;

  useEffect(() => {
    let active = true;
    adminSeoApi.getSettings()
      .then((response: { data?: PublicSeoConfig }) => {
        if (!active || !response.data) return;
        setSettings(response.data.settings);
        setPages(response.data.pages);
        setActivePageKey(response.data.pages[0]?.page_key ?? '');
      })
      .catch((error: unknown) => {
        if (active) setMessage({ type: 'error', text: getErrorMessage(error) });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const saveGlobalSettings = async (event: FormEvent) => {
    event.preventDefault();
    setSavingGlobal(true);
    setMessage(null);
    try {
      const response = await adminSeoApi.updateSettings(settings) as { data?: PublicSeoConfig; message?: string };
      if (response.data) {
        setSettings(response.data.settings);
        setPages(response.data.pages);
      }
      setMessage({ type: 'success', text: response.message ?? 'Global SEO settings saved.' });
    } catch (error: unknown) {
      setMessage({ type: 'error', text: getErrorMessage(error) });
    } finally {
      setSavingGlobal(false);
    }
  };

  const updateActivePage = (updates: Partial<SeoPageMetadata>) => {
    if (!activePage) return;
    setPages((current) => current.map((page) =>
      page.page_key === activePage.page_key ? { ...page, ...updates } : page
    ));
  };

  const savePageSettings = async (event: FormEvent) => {
    event.preventDefault();
    if (!activePage) return;
    setSavingPage(true);
    setMessage(null);
    try {
      const response = await adminSeoApi.updatePage(activePage.page_key, activePage) as {
        data?: SeoPageMetadata[];
        message?: string;
      };
      if (response.data) setPages(response.data);
      setMessage({ type: 'success', text: response.message ?? 'Page SEO settings saved.' });
    } catch (error: unknown) {
      setMessage({ type: 'error', text: getErrorMessage(error) });
    } finally {
      setSavingPage(false);
    }
  };

  const updateFaq = (index: number, updates: Partial<SeoFaq>) => {
    if (!activePage) return;
    const faqs = activePage.faqs.map((faq, faqIndex) =>
      faqIndex === index ? { ...faq, ...updates } : faq
    );
    updateActivePage({ faqs });
  };

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading SEO settings...</div>;
  }

  const fieldClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-700/20';
  const labelClass = 'block text-xs font-semibold text-slate-700';

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex items-start gap-3">
        <div className="rounded-xl bg-navy-900 p-3 text-gold-400"><Search className="h-5 w-5" /></div>
        <div>
          <h1 className="text-xl font-black text-slate-900">SEO & AEO Settings</h1>
          <p className="mt-1 text-sm text-slate-600">Manage public metadata, structured content and the indexable page allowlist.</p>
        </div>
      </header>

      {message && (
        <div role="status" className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${
          message.type === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-red-200 bg-red-50 text-red-800'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4" /> : <AlertCircle className="mt-0.5 h-4 w-4" />}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={saveGlobalSettings} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Globe className="h-4 w-4 text-navy-800" />
          <h2 className="text-sm font-bold text-slate-900">Global defaults</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className={labelClass}>Website name
            <input className={fieldClass} value={settings.website_name} onChange={(e) => setSettings({ ...settings, website_name: e.target.value })} required />
          </label>
          <label className={labelClass}>Canonical HTTPS domain
            <input className={fieldClass} type="url" value={settings.canonical_domain} onChange={(e) => setSettings({ ...settings, canonical_domain: e.target.value })} required />
          </label>
          <label className={labelClass}>Default page title
            <input className={fieldClass} value={settings.default_page_title} onChange={(e) => setSettings({ ...settings, default_page_title: e.target.value })} required maxLength={255} />
          </label>
          <label className={labelClass}>Default description
            <textarea className={fieldClass} value={settings.default_meta_description} onChange={(e) => setSettings({ ...settings, default_meta_description: e.target.value })} required maxLength={320} rows={2} />
          </label>
          <label className={labelClass}>Social title
            <input className={fieldClass} value={settings.default_social_title} onChange={(e) => setSettings({ ...settings, default_social_title: e.target.value })} maxLength={255} />
          </label>
          <label className={labelClass}>Social description
            <textarea className={fieldClass} value={settings.default_social_description} onChange={(e) => setSettings({ ...settings, default_social_description: e.target.value })} maxLength={320} rows={2} />
          </label>
          <label className={labelClass}>Social image URL or site path
            <input className={fieldClass} value={settings.default_social_image_url} onChange={(e) => setSettings({ ...settings, default_social_image_url: e.target.value })} maxLength={1000} />
          </label>
          <label className={labelClass}>Language
            <input className={fieldClass} value={settings.language} onChange={(e) => setSettings({ ...settings, language: e.target.value })} required maxLength={10} />
          </label>
        </div>
        <div className="flex flex-wrap gap-5">
          {([
            ['default_indexable', 'Allow indexing by default'],
            ['default_follow', 'Allow crawlers to follow links'],
            ['sitemap_enabled', 'Enable sitemap generation'],
          ] as const).map(([key, label]) => (
            <label key={key} className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input type="checkbox" checked={settings[key]} onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })} />
              {label}
            </label>
          ))}
        </div>
        <button type="submit" disabled={savingGlobal} className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-60">
          <Save className="h-4 w-4" />{savingGlobal ? 'Saving...' : 'Save global settings'}
        </button>
      </form>

      <form onSubmit={savePageSettings} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-bold text-slate-900">Page metadata and public content</h2>
          <select className="rounded-lg border border-slate-300 px-3 py-2 text-xs" value={activePageKey} onChange={(e) => setActivePageKey(e.target.value)}>
            {pages.map((page) => <option key={page.page_key} value={page.page_key}>{page.label}</option>)}
          </select>
        </div>
        {!activePage ? <p className="text-sm text-slate-500">No page settings are available.</p> : (
          <>
            <p className="text-xs text-slate-500">Route: <code>{activePage.path}</code>. Dynamic records are included only when their public API marks them active.</p>
            <div className="grid gap-4 md:grid-cols-2">
              <label className={labelClass}>Title template
                <input className={fieldClass} value={activePage.title_template} onChange={(e) => updateActivePage({ title_template: e.target.value })} required maxLength={255} />
              </label>
              <label className={labelClass}>Description template
                <textarea className={fieldClass} value={activePage.description_template} onChange={(e) => updateActivePage({ description_template: e.target.value })} required rows={2} />
              </label>
              <label className={labelClass}>Canonical URL (optional override)
                <input className={fieldClass} value={activePage.canonical_url ?? ''} onChange={(e) => updateActivePage({ canonical_url: e.target.value || null })} />
              </label>
              <label className={labelClass}>Social image URL or site path
                <input className={fieldClass} value={activePage.social_image_url ?? ''} onChange={(e) => updateActivePage({ social_image_url: e.target.value || null })} />
              </label>
              <label className={labelClass}>Social title template
                <input className={fieldClass} value={activePage.og_title_template ?? ''} onChange={(e) => updateActivePage({ og_title_template: e.target.value || null })} />
              </label>
              <label className={labelClass}>Social description template
                <textarea className={fieldClass} value={activePage.og_description_template ?? ''} onChange={(e) => updateActivePage({ og_description_template: e.target.value || null })} rows={2} />
              </label>
              <label className={labelClass}>Visible summary
                <textarea className={fieldClass} value={activePage.summary ?? ''} onChange={(e) => updateActivePage({ summary: e.target.value || null })} rows={2} />
              </label>
              <label className={labelClass}>Visible introduction
                <textarea className={fieldClass} value={activePage.introduction ?? ''} onChange={(e) => updateActivePage({ introduction: e.target.value || null })} rows={2} />
              </label>
            </div>
            <div className="flex flex-wrap gap-5">
              {([
                ['indexable', 'Index this page'],
                ['follow', 'Follow links'],
                ['include_in_sitemap', 'Include in sitemap'],
              ] as const).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input type="checkbox" checked={activePage[key]} onChange={(e) => updateActivePage({ [key]: e.target.checked })} />
                  {label}
                </label>
              ))}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800">Frequently asked questions</h3>
                <button type="button" onClick={() => updateActivePage({ faqs: [...activePage.faqs, { question: '', answer: '' }] })} className="inline-flex items-center gap-1 text-xs font-semibold text-navy-800">
                  <Plus className="h-3.5 w-3.5" />Add FAQ
                </button>
              </div>
              {activePage.faqs.map((faq, index) => (
                <div key={`${activePage.page_key}-faq-${index}`} className="grid gap-3 rounded-lg border border-slate-200 p-3 md:grid-cols-[1fr_1fr_auto]">
                  <input className={fieldClass} aria-label={`FAQ ${index + 1} question`} placeholder="Question" value={faq.question} onChange={(e) => updateFaq(index, { question: e.target.value })} />
                  <textarea className={fieldClass} aria-label={`FAQ ${index + 1} answer`} placeholder="Answer" rows={2} value={faq.answer} onChange={(e) => updateFaq(index, { answer: e.target.value })} />
                  <button type="button" aria-label={`Remove FAQ ${index + 1}`} onClick={() => updateActivePage({ faqs: activePage.faqs.filter((_, faqIndex) => faqIndex !== index) })} className="self-center text-red-700"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Search preview</p>
              <p className="mt-1 text-sm font-semibold text-blue-800">{activePage.title_template || settings.default_page_title}</p>
              <p className="text-xs text-slate-600">{activePage.description_template || settings.default_meta_description}</p>
              <p className="mt-1 text-[10px] text-emerald-800">{settings.canonical_domain}{activePage.path}</p>
            </div>
            <button type="submit" disabled={savingPage} className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-60">
              <Save className="h-4 w-4" />{savingPage ? 'Saving...' : 'Save page settings'}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
