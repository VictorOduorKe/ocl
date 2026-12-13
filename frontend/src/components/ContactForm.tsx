import React, { useEffect, useState } from 'react';
import {
  Send,
  CheckCircle,
  Copy,
  AlertCircle,
  Shield,
  Loader2,
  RefreshCw,
  Building,
  User,
  Mail,
  Phone,
  Tag
} from 'lucide-react';
import { contactApi } from '../services/api';

interface CategoryOption {
  value: string;
  label: string;
  description: string;
}

export default function ContactForm() {
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organisationName, setOrganisationName] = useState('');
  const [category, setCategory] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let isMounted = true;
    async function fetchCats() {
      try {
        const res = await contactApi.getCategories();
        if (isMounted && res.data) {
          const rawList = Array.isArray(res.data) ? res.data : (res.data.data || []);
          const normalized: CategoryOption[] = rawList.map((c: any) => {
            if (typeof c === 'string') {
              return { value: c, label: c, description: '' };
            }
            return {
              value: String(c.value || c.name || c.id || ''),
              label: String(c.label || c.name || c.value || ''),
              description: String(c.description || '')
            };
          });
          setCategories(normalized);
          if (normalized.length > 0) {
            setCategory(normalized[0].value);
          }
        }
      } catch (err) {
        console.error('Failed to load contact categories:', err);
      } finally {
        if (isMounted) setLoadingCategories(false);
      }
    }
    fetchCats();
    return () => {
      isMounted = false;
    };
  }, []);

  function validate() {
    const errors: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errors.full_name = 'Full name must be at least 2 characters.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      errors.email = 'Please provide a valid email address.';
    }
    if (!category) {
      errors.category = 'Please select an enquiry category.';
    }
    if (!subject.trim() || subject.trim().length < 5) {
      errors.subject = 'Subject must be at least 5 characters.';
    }
    if (!message.trim() || message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters.';
    }
    if (!consentGiven) {
      errors.consent_given = 'You must consent to data processing for civic enquiry handling.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await contactApi.submitEnquiry({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        organisation_name: organisationName.trim() || undefined,
        category,
        subject: subject.trim(),
        message: message.trim(),
        consent_given: consentGiven
      });

      if (res.success && res.data?.reference_number) {
        setReferenceNumber(res.data.reference_number);
        setSubmissionSuccess(true);
      } else {
        setErrorMessage(res.message || 'Unable to record your enquiry.');
      }
    } catch (err: any) {
      if (err.status === 429) {
        setErrorMessage('Too many contact requests from your connection. Please wait a few minutes before submitting again.');
      } else if (err.errors) {
        const backendErrors: Record<string, string> = {};
        Object.entries(err.errors).forEach(([k, v]) => {
          backendErrors[k] = Array.isArray(v) ? v[0] : String(v);
        });
        setFieldErrors(backendErrors);
        setErrorMessage('Please correct the highlighted errors below.');
      } else {
        setErrorMessage(err.message || 'An error occurred while submitting your enquiry.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setFullName('');
    setEmail('');
    setPhone('');
    setOrganisationName('');
    if (categories.length > 0) setCategory(categories[0].value);
    setSubject('');
    setMessage('');
    setConsentGiven(false);
    setSubmissionSuccess(false);
    setReferenceNumber(null);
    setFieldErrors({});
    setErrorMessage(null);
  }

  function handleCopyReference() {
    if (referenceNumber) {
      navigator.clipboard.writeText(referenceNumber);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 3000);
    }
  }

  // Success view with Reference Number
  if (submissionSuccess && referenceNumber) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm text-center space-y-6">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle className="w-9 h-9" />
        </div>

        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-navy-950">
            Enquiry Successfully Submitted
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Your enquiry has been securely logged with our secretariat. An email confirmation has been sent to <span className="font-semibold text-navy-900">{email}</span>.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 max-w-md mx-auto">
          <span className="text-xs uppercase font-bold text-slate-500 tracking-wider block mb-1">
            Official Reference Number
          </span>
          <div className="flex items-center justify-center gap-3">
            <span className="text-2xl font-mono font-extrabold text-navy-900 tracking-wider">
              {referenceNumber}
            </span>
            <button
              onClick={handleCopyReference}
              className="p-2 text-slate-500 hover:text-navy-900 hover:bg-slate-200 rounded-lg transition-colors"
              title="Copy Reference"
            >
              {copiedRef ? (
                <span className="text-xs font-bold text-emerald-600">Copied!</span>
              ) : (
                <Copy className="w-5 h-5" />
              )}
            </button>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Quote this reference in any follow-up inquiries or official communications.
          </p>
        </div>

        <div className="pt-4 flex justify-center">
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-navy-900 text-white font-semibold text-sm hover:bg-navy-950 transition-colors shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-xl font-extrabold text-navy-950 tracking-tight">
          Send Us an Enquiry or Submission
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Direct communication channel for citizens, civil society, institutions, and media.
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>{errorMessage}</div>
        </div>
      )}

      {/* Identity Fields: Name and Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Full Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Wanjiku Muthoni"
              className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-gold-500 transition-colors ${
                fieldErrors.full_name ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
              }`}
            />
          </div>
          {fieldErrors.full_name && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.full_name}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Official Email Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. wanjiku@example.ke"
              className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-gold-500 transition-colors ${
                fieldErrors.email ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>
          )}
        </div>
      </div>

      {/* Optional Phone & Organisation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Telephone Number <span className="text-slate-400 lowercase font-normal">(optional)</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+254 700 000 000"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-gold-500 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Affiliation / Organisation <span className="text-slate-400 lowercase font-normal">(optional)</span>
          </label>
          <div className="relative">
            <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              value={organisationName}
              onChange={(e) => setOrganisationName(e.target.value)}
              placeholder="e.g. County Civic Caucus"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-gold-500 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Category Selection */}
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
          Enquiry Category <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={loadingCategories}
            className={`w-full pl-10 pr-8 py-2.5 rounded-xl border text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-gold-500 transition-colors appearance-none ${
              fieldErrors.category ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
            }`}
          >
            {categories.map((c, idx) => (
              <option key={c.value ? `cat-${c.value}` : `cat-${idx}`} value={c.value}>
                {c.label}{c.description ? ` — ${c.description}` : ''}
              </option>
            ))}
          </select>
        </div>
        {fieldErrors.category && (
          <p className="text-xs text-red-600 mt-1">{fieldErrors.category}</p>
        )}
      </div>

      {/* Subject */}
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
          Subject / Heading <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Brief summary of your inquiry or submission"
          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-gold-500 transition-colors ${
            fieldErrors.subject ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
          }`}
        />
        {fieldErrors.subject && (
          <p className="text-xs text-red-600 mt-1">{fieldErrors.subject}</p>
        )}
      </div>

      {/* Message */}
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
          Enquiry Message & Details <span className="text-red-500">*</span>
        </label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Please provide comprehensive context regarding your request or inquiry..."
          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-gold-500 transition-colors ${
            fieldErrors.message ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
          }`}
        />
        <div className="flex justify-between items-center text-xs text-slate-400 mt-1">
          <span>{message.length} characters</span>
          <span>Minimum 10 characters</span>
        </div>
        {fieldErrors.message && (
          <p className="text-xs text-red-600 mt-1">{fieldErrors.message}</p>
        )}
      </div>

      {/* Explicit Consent (Kenya Data Protection Act 2019) */}
      <div className={`p-4 rounded-xl border ${fieldErrors.consent_given ? 'border-red-300 bg-red-50/40' : 'border-slate-200 bg-slate-50/70'}`}>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consentGiven}
            onChange={(e) => setConsentGiven(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-gold-600 focus:ring-gold-500"
          />
          <div className="text-xs text-slate-600 leading-relaxed">
            <span className="font-semibold text-slate-900">
              I consent to Open Civic AI Lab processing my contact details
            </span>{' '}
            for the purpose of answering this enquiry and maintaining civic audit correspondence under the{' '}
            <span className="font-medium text-navy-900">Kenya Data Protection Act 2019</span>. My data will not be used for unsolicited promotional marketing.
          </div>
        </label>
        {fieldErrors.consent_given && (
          <p className="text-xs text-red-600 mt-1.5 pl-7">{fieldErrors.consent_given}</p>
        )}
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto px-8 py-3 rounded-xl bg-navy-900 text-white font-bold text-sm hover:bg-navy-950 focus:outline-none focus:ring-2 focus:ring-gold-500 transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-gold-400" />
              <span>Transmitting Securely...</span>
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
  );
}
