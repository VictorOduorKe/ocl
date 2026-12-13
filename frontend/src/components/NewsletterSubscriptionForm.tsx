import React, { useEffect, useState } from 'react';
import { Mail, Check, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import { subscriptionApi } from '../services/api';
import { SubscriptionCategory } from '../types';

interface NewsletterSubscriptionFormProps {
  className?: string;
  compact?: boolean;
}

export default function NewsletterSubscriptionForm({
  className = '',
  compact = false
}: NewsletterSubscriptionFormProps) {
  const [categories, setCategories] = useState<SubscriptionCategory[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);

  const [loadingCats, setLoadingCats] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchCategories() {
      try {
        const res = await subscriptionApi.getCategories();
        if (isMounted && res.data) {
          setCategories(res.data);
          // By default select all active categories
          setSelectedCategoryIds(res.data.map((c: SubscriptionCategory) => c.id));
        }
      } catch (err) {
        console.error('Failed to load subscription categories:', err);
      } finally {
        if (isMounted) setLoadingCats(false);
      }
    }
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  function toggleCategory(catId: number) {
    if (selectedCategoryIds.includes(catId)) {
      setSelectedCategoryIds(selectedCategoryIds.filter((id) => id !== catId));
    } else {
      setSelectedCategoryIds([...selectedCategoryIds, catId]);
    }
  }

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (!consentGiven) {
      setErrorMessage('Please confirm your consent to receive civic notifications.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await subscriptionApi.subscribe({
        email: email.trim(),
        name: name.trim() || undefined,
        category_ids: selectedCategoryIds,
        consent_given: consentGiven
      });

      if (res.success) {
        setSuccessMessage(
          res.message ||
            'Subscription received! Please check your email inbox to verify and activate your subscription.'
        );
        setEmail('');
        setName('');
        setConsentGiven(false);
      } else {
        setErrorMessage(res.message || 'Unable to complete subscription.');
      }
    } catch (err: any) {
      if (err.status === 429) {
        setErrorMessage('Too many subscription attempts. Please wait a moment before trying again.');
      } else {
        setErrorMessage(err.message || 'Subscription failed. Please verify your email and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (successMessage) {
    return (
      <div className={`p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-sm space-y-2 ${className}`}>
        <div className="flex items-center gap-2 text-emerald-400 font-bold">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>Verification Email Dispatched</span>
        </div>
        <p className="text-xs leading-relaxed text-emerald-100">
          {successMessage}
        </p>
        <button
          onClick={() => setSuccessMessage(null)}
          className="text-[11px] font-semibold text-emerald-400 underline hover:text-emerald-300 pt-1"
        >
          Subscribe another address
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubscribe} className={`space-y-4 ${className}`}>
      {errorMessage && (
        <div className="p-3 rounded-lg bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Categories Multi-Select Pills */}
      {categories.length > 0 && (
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gold-400 block">
            Select Subscription Channels
          </label>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const selected = selectedCategoryIds.includes(cat.id);
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors flex items-center gap-1 ${
                    selected
                      ? 'bg-gold-500 text-navy-950 font-bold shadow-xs'
                      : 'bg-navy-900 text-slate-300 border border-navy-700 hover:border-slate-500'
                  }`}
                  title={cat.description || cat.name}
                >
                  {selected && <Check className="w-3 h-3" />}
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Inputs: Name (if not compact) & Email */}
      <div className="space-y-2">
        {!compact && (
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name (optional)"
            className="w-full px-3.5 py-2 rounded-lg bg-navy-900 border border-navy-700 text-slate-100 placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-gold-500 transition-colors"
          />
        )}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-navy-900 border border-navy-700 text-slate-100 placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-gold-500 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-xs transition-colors shrink-0 flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-navy-950" />
            ) : (
              <span>Subscribe</span>
            )}
          </button>
        </div>
      </div>

      {/* Explicit Consent (Kenya Data Protection Act 2019) */}
      <div className="pt-0.5">
        <label className="flex items-start gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={consentGiven}
            onChange={(e) => setConsentGiven(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 rounded border-navy-700 bg-navy-900 text-gold-500 focus:ring-gold-500"
          />
          <span className="text-[10px] text-slate-400 leading-normal">
            I agree to receive verified email notifications and public updates. Manage or cancel at any time. (Kenya DPA 2019 compliant).
          </span>
        </label>
      </div>
    </form>
  );
}
