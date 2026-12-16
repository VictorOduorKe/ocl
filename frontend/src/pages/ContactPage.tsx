import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import OrganisationContactDetails from '../components/common/OrganisationContactDetails';
import SocialMediaLinks from '../components/common/SocialMediaLinks';
import { contactApi } from '../services/api';
import {
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  FileText,
  Building,
  MapPin,
  Clock,
  Shield,
  HelpCircle,
  Phone,
  Globe
} from 'lucide-react';
import SeoPageContent from '../seo/SeoPageContent';

const CATEGORIES = [
  { value: 'GENERAL', label: 'General Enquiry' },
  { value: 'PARTNERSHIP', label: 'Partnership & Collaboration' },
  { value: 'MEDIA', label: 'Media & Communications' },
  { value: 'TECHNICAL', label: 'Technical & Platform Support' },
  { value: 'WHISTLEBLOWING', label: 'Civic Watch & Whistleblowing' },
  { value: 'FEEDBACK', label: 'Public Participation & Feedback' }
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    telephone_number: '',
    organisation_name: '',
    county: '',
    category: 'GENERAL',
    subject: '',
    message: '',
    consent_given: false
  });

  const [loading, setLoading] = useState(false);
  const [successResult, setSuccessResult] = useState<{
    reference_number: string;
    message: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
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
    setErrorMessage(null);

    if (!formData.consent_given) {
      setErrorMessage(
        'Please confirm your consent for Open Civic AI Lab to process your contact details.'
      );
      return;
    }

    setLoading(true);
    try {
      const res = await contactApi.submitEnquiry(formData);
      setSuccessResult({
        reference_number: res.data?.reference_number || 'ENQ-RECEIVED',
        message:
          res.message ||
          'Your enquiry has been received. Our secretariat will review and respond shortly.'
      });
      setFormData({
        full_name: '',
        email: '',
        telephone_number: '',
        organisation_name: '',
        county: '',
        category: 'GENERAL',
        subject: '',
        message: '',
        consent_given: false
      });
    } catch (err: any) {
      setErrorMessage(
        err.message ||
          err.data?.message ||
          'Failed to submit your enquiry. Please check your inputs and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">

      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 text-white py-16 px-4 sm:px-6 lg:px-8 border-b-4 border-gold-500 shadow-inner">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 text-gold-400 border border-gold-500/30 text-xs font-bold tracking-wide uppercase mb-4">
              <Mail className="w-3.5 h-3.5" />
              Direct Citizen & Institutional Channels
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Get in Touch with Open Civic AI Lab
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
              We welcome enquiries from Kenyan citizens, civil society organisations, county governments, researchers, and partners advancing transparent governance and AI-assisted civic accountability.
            </p>
          </div>
        </div>
      </section>

      <SeoPageContent pageKey="contact" />

      {/* Main 2-Column Section */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Contact Form (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <div className="border-b border-slate-100 pb-5 mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-navy-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gold-600" />
                  Send an Official Enquiry
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  All submissions are assigned a tracking reference and routed to the relevant secretariat team.
                </p>
              </div>

              {successResult ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-4 animate-fadeIn">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-emerald-100 text-emerald-600">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-emerald-950">
                        Enquiry Successfully Submitted
                      </h3>
                      <p className="text-xs text-emerald-700">
                        Your message has been securely recorded on our audit ledger.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-emerald-300 shadow-2xs">
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Tracking Reference Number
                    </span>
                    <span className="text-xl font-mono font-extrabold text-navy-900 tracking-wider">
                      {successResult.reference_number}
                    </span>
                    <p className="text-xs text-slate-500 mt-1">
                      Please retain this reference code for follow-ups and records.
                    </p>
                  </div>

                  <p className="text-sm text-emerald-800 leading-relaxed">
                    {successResult.message}
                  </p>

                  <button
                    onClick={() => setSuccessResult(null)}
                    className="mt-2 inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-navy-900 text-white hover:bg-navy-950 transition-colors shadow-xs"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {errorMessage && (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3 text-sm">
                      <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Name & Email Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="full_name"
                        required
                        value={formData.full_name}
                        onChange={handleChange}
                        placeholder="e.g. Amani Odhiambo"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Official Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="e.g. amani@example.org"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 transition-all"
                      />
                    </div>
                  </div>

                  {/* Telephone & Organisation Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Telephone Number
                      </label>
                      <input
                        type="tel"
                        name="telephone_number"
                        value={formData.telephone_number}
                        onChange={handleChange}
                        placeholder="e.g. +254 700 000 000"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Organisation / Institution
                      </label>
                      <input
                        type="text"
                        name="organisation_name"
                        value={formData.organisation_name}
                        onChange={handleChange}
                        placeholder="e.g. County Civic Forum"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 transition-all"
                      />
                    </div>
                  </div>

                  {/* County & Category Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        County (Optional)
                      </label>
                      <input
                        type="text"
                        name="county"
                        value={formData.county}
                        onChange={handleChange}
                        placeholder="e.g. Nairobi, Kisumu, Mombasa"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Enquiry Category <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="category"
                        required
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 transition-all bg-white"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Subject <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="subject"
                      required
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Brief summary of your enquiry"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 transition-all"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Provide comprehensive details about your enquiry, request, or proposal..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 transition-all"
                    />
                  </div>

                  {/* Consent Checkbox */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-start gap-3">
                      <input
                        id="consent-checkbox"
                        type="checkbox"
                        name="consent_given"
                        required
                        checked={formData.consent_given}
                        onChange={handleChange}
                        className="mt-1 rounded border-slate-400 text-gold-600 focus:ring-gold-500 w-4 h-4"
                      />
                      <label htmlFor="consent-checkbox" className="text-xs text-slate-600 leading-relaxed cursor-pointer">
                        <span className="font-bold text-slate-800">
                          Privacy & Data Processing Consent:
                        </span>{' '}
                        I agree to Open Civic AI Lab collecting and processing the submitted information in compliance with the Kenya Data Protection Act 2019 solely for processing this enquiry.
                      </label>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full sm:w-auto px-8 py-3 bg-navy-900 hover:bg-navy-950 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 border-b-2 border-gold-500 disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <span className="animate-spin inline-block mr-1">↻</span>
                          <span>Submitting Enquiry...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 text-gold-400" />
                          <span>Submit Official Enquiry</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Database-Driven Organisation Details & Social Media (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <OrganisationContactDetails variant="full" />

            {/* Social Media Grid Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-navy-900 font-bold text-sm">
                  <Globe className="w-4 h-4 text-gold-600" />
                  <h4>Official Digital Channels</h4>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">Verified</span>
              </div>
              <p className="text-xs text-slate-500">
                Connect with our public channels for announcements, live budget analyses, civic webinars, and developer releases:
              </p>
              <SocialMediaLinks variant="card" />
            </div>

            {/* Public Service Guarantee Card */}
            <div className="bg-gradient-to-br from-gold-500/10 via-amber-500/5 to-transparent rounded-2xl border border-gold-500/30 p-6 space-y-3">
              <div className="flex items-center gap-2 text-navy-950 font-bold text-sm">
                <Shield className="w-4 h-4 text-gold-600" />
                <h4>Citizen Service Charter</h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Open Civic AI Lab acknowledges all public enquiries within <strong>24 business hours</strong>. Sensitive disclosures and whistleblowing submissions are protected under national civic safety guidelines.
              </p>
            </div>
          </div>
        </div>
      </main>

    </div>
  );
}
