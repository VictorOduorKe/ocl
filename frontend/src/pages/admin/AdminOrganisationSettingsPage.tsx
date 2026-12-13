import React, { useEffect, useState } from 'react';
import { adminContactApi } from '../../services/api';
import { OrganisationSettings } from '../../types';
import {
  Building2,
  Save,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Mail,
  Phone,
  Clock,
  Eye,
  EyeOff,
  ShieldCheck,
  Globe
} from 'lucide-react';

export default function AdminOrganisationSettingsPage() {
  const [formData, setFormData] = useState<Partial<OrganisationSettings>>({
    organisation_name: '',
    official_email: '',
    primary_phone: '',
    alternative_phone: '',
    official_website_url: '',
    country: 'Kenya',
    county: 'Nairobi',
    city: 'Nairobi',
    physical_address: '',
    building_or_street: '',
    postal_address: '',
    postal_code: '',
    general_enquiries_email: '',
    partnership_enquiries_email: '',
    public_engagement_email: '',
    office_working_hours: '',
    additional_contact_instructions: '',
    is_publicly_visible: true,
    show_physical_address: true,
    show_phone_numbers: true,
    show_working_hours: true
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await adminContactApi.getSettings();
      if (res?.data) {
        setFormData(res.data);
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || 'Failed to load organisation settings.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await adminContactApi.updateSettings(formData);
      setMessage({
        type: 'success',
        text: res.message || 'Organisation settings saved and chained to audit ledger.'
      });
      if (res.data) {
        setFormData(res.data);
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || err.data?.message || 'Failed to update settings.'
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent animate-spin rounded-full mx-auto" />
        <p className="text-sm text-slate-500">Loading organisation configuration...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-100 text-gold-900 border border-gold-300 text-xs font-bold mb-2">
            <Building2 className="w-3.5 h-3.5 text-gold-700" />
            Organisation Profile & Contact Master
          </div>
          <h1 className="text-2xl font-extrabold text-navy-950">
            Organisation Contact & Address Settings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure sovereign identity, physical premises, official communication desks, and public visibility controls.
          </p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-2 border-b-2 border-gold-500 disabled:opacity-50 shrink-0"
        >
          {saving ? <span className="animate-spin">↻</span> : <Save className="w-4 h-4 text-gold-400" />}
          <span>Save Changes</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
            message.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Visibility Controls */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-navy-900 font-bold text-base border-b border-slate-100 pb-3">
            <Eye className="w-5 h-5 text-gold-600" />
            <h2>Public Visibility Controls</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                name="is_publicly_visible"
                checked={!!formData.is_publicly_visible}
                onChange={handleChange}
                className="rounded border-slate-300 text-gold-600 focus:ring-gold-500 w-4 h-4"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">Master Public Visibility</span>
                <span className="text-slate-500">Display contact info on frontend</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                name="show_physical_address"
                checked={!!formData.show_physical_address}
                onChange={handleChange}
                className="rounded border-slate-300 text-gold-600 focus:ring-gold-500 w-4 h-4"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">Show Physical Address</span>
                <span className="text-slate-500">Building, street, and postal</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                name="show_phone_numbers"
                checked={!!formData.show_phone_numbers}
                onChange={handleChange}
                className="rounded border-slate-300 text-gold-600 focus:ring-gold-500 w-4 h-4"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">Show Phone Numbers</span>
                <span className="text-slate-500">Primary & secondary telephone</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                name="show_working_hours"
                checked={!!formData.show_working_hours}
                onChange={handleChange}
                className="rounded border-slate-300 text-gold-600 focus:ring-gold-500 w-4 h-4"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">Show Working Hours</span>
                <span className="text-slate-500">Secretariat operating times</span>
              </div>
            </label>
          </div>
        </div>

        {/* Section 1: Organisation Identity */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-navy-900 font-bold text-base border-b border-slate-100 pb-3">
            <Building2 className="w-5 h-5 text-gold-600" />
            <h2>Organisation Identity & Telephony</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Organisation Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="organisation_name"
                required
                value={formData.organisation_name || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Official Website URL
              </label>
              <input
                type="url"
                name="official_website_url"
                value={formData.official_website_url || ''}
                onChange={handleChange}
                placeholder="https://example.ke"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Primary Telephone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="primary_phone"
                required
                value={formData.primary_phone || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Alternative Telephone Number
              </label>
              <input
                type="text"
                name="alternative_phone"
                value={formData.alternative_phone || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Official Secretariat Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="official_email"
                required
                value={formData.official_email || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Physical & Postal Address */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-navy-900 font-bold text-base border-b border-slate-100 pb-3">
            <MapPin className="w-5 h-5 text-gold-600" />
            <h2>Physical & Postal Address</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Country <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="country"
                required
                value={formData.country || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                County <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="county"
                required
                value={formData.county || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Town / City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="city"
                required
                value={formData.city || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Physical Address Description <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="physical_address"
                required
                value={formData.physical_address || ''}
                onChange={handleChange}
                placeholder="e.g. Civic Hub Tower, 4th Floor, Community Area"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Building or Street Details
              </label>
              <input
                type="text"
                name="building_or_street"
                value={formData.building_or_street || ''}
                onChange={handleChange}
                placeholder="e.g. Ragati Road, Upper Hill"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Postal Address (P.O. Box)
              </label>
              <input
                type="text"
                name="postal_address"
                value={formData.postal_address || ''}
                onChange={handleChange}
                placeholder="e.g. 54321-00200"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Postal Code
              </label>
              <input
                type="text"
                name="postal_code"
                value={formData.postal_code || ''}
                onChange={handleChange}
                placeholder="e.g. 00100"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Specialized Communication Channels */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-navy-900 font-bold text-base border-b border-slate-100 pb-3">
            <Mail className="w-5 h-5 text-gold-600" />
            <h2>Specialized Communication Inboxes</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                General Enquiries Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="general_enquiries_email"
                required
                value={formData.general_enquiries_email || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Partnership Enquiries Email
              </label>
              <input
                type="email"
                name="partnership_enquiries_email"
                value={formData.partnership_enquiries_email || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Public Engagement Email
              </label>
              <input
                type="email"
                name="public_engagement_email"
                value={formData.public_engagement_email || ''}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Operating Hours & Directives */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-navy-900 font-bold text-base border-b border-slate-100 pb-3">
            <Clock className="w-5 h-5 text-gold-600" />
            <h2>Office Working Hours & Instructions</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Office Working Hours
              </label>
              <input
                type="text"
                name="office_working_hours"
                value={formData.office_working_hours || ''}
                onChange={handleChange}
                placeholder="e.g. Monday - Friday: 8:00 AM - 5:00 PM EAT"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Additional Citizen Instructions
              </label>
              <textarea
                name="additional_contact_instructions"
                rows={2}
                value={formData.additional_contact_instructions || ''}
                onChange={handleChange}
                placeholder="e.g. For urgent emergency response, please submit an incident report or alert county liaison."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 bg-navy-900 hover:bg-navy-950 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center gap-2 border-b-2 border-gold-500 disabled:opacity-50"
          >
            {saving ? <span className="animate-spin">↻</span> : <Save className="w-4 h-4 text-gold-400" />}
            <span>Save Organisation Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
}

