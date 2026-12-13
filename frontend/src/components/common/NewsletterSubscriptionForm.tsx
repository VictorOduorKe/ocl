import React, { useState, useEffect } from 'react';
import { Send, CheckCircle2, AlertCircle, ShieldCheck, Mail } from 'lucide-react';
import { SubscriptionCategory } from '../../types';
import { newsletterApi } from '../../services/api';

interface NewsletterSubscriptionFormProps {
  variant?: 'footer' | 'standalone' | 'compact';
  className?: string;
}

export default function NewsletterSubscriptionForm({
  variant = 'footer',
  className = ''
}: NewsletterSubscriptionFormProps) {
  const [email, setEmail] = useState('');
  const [categories, setCategories] = useState<SubscriptionCategory[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [consent, setConsent] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    newsletterApi
      .getCategories()
      .then((res) => {
        if (isMounted) {
          const cats = res?.data || res || [];
          setCategories(cats);
          // By default, select all active categories
          setSelectedCategoryIds(cats.map((c: SubscriptionCategory) => c.id));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleCategory = (id: number) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((cId) => cId !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email.trim()) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (!consent) {
      setErrorMessage('Please confirm your consent to receive updates.');
      return;
    }

    if (categories.length > 0 && selectedCategoryIds.length === 0) {
      setErrorMessage('Please select at least one subscription category.');
      setShowCategoryPicker(true);
      return;
    }

    setLoading(true);
    try {
      let categoriesToSubmit = selectedCategoryIds;

      // Retry loading categories on submit if initial fetch had not yet populated
      if (categories.length === 0) {
        const catRes = await newsletterApi.getCategories();
        const fetchedCats = catRes?.data || catRes || [];
        if (Array.isArray(fetchedCats) && fetchedCats.length > 0) {
          setCategories(fetchedCats);
          categoriesToSubmit = fetchedCats.map((c: SubscriptionCategory) => c.id);
          setSelectedCategoryIds(categoriesToSubmit);
        }
      }

      const response = await newsletterApi.subscribe({
        email: email.trim(),
        categories: categoriesToSubmit,
        consent: true
      });
      setSuccessMessage(
        response.message ||
          'Subscription initiated! Please check your email inbox to confirm your subscription.'
      );
      setEmail('');
      setConsent(false);
    } catch (err: any) {
      setErrorMessage(
        err.message ||
          err.data?.message ||
          'Unable to complete subscription. Please verify your email and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const isDark = variant === 'footer';

  return (
    <div className={`${className}`}>
      {successMessage ? (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
            isDark
              ? 'bg-navy-900 border-gold-500/40 text-slate-200'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <CheckCircle2
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              isDark ? 'text-gold-400' : 'text-emerald-600'
            }`}
          />
          <div className="text-xs leading-relaxed">
            <p className="font-bold mb-1">Check Your Inbox</p>
            <p>{successMessage}</p>
            <button
              onClick={() => setSuccessMessage(null)}
              className="mt-2 text-gold-400 hover:underline font-semibold"
            >
              Subscribe another email
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Mail
                className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your official email..."
                disabled={loading}
                className={`w-full pl-9 pr-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-2 transition-all ${
                  isDark
                    ? 'bg-navy-900 border-navy-800 text-white placeholder-slate-500 focus:ring-gold-500/50 focus:border-gold-500'
                    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:ring-navy-900/20 focus:border-navy-900'
                }`}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 shrink-0 ${
                isDark
                  ? 'bg-gold-500 hover:bg-gold-400 text-navy-950 shadow-xs'
                  : 'bg-navy-900 hover:bg-navy-950 text-white shadow-xs'
              } disabled:opacity-50`}
            >
              {loading ? (
                <span className="inline-block animate-spin mr-1">↻</span>
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Subscribe</span>
            </button>
          </div>

          {/* Toggle Categories Link */}
          {categories.length > 0 && (
            <div>
              <button
                type="button"
                onClick={() => setShowCategoryPicker(!showCategoryPicker)}
                className={`text-[11px] font-medium underline-offset-2 hover:underline transition-colors ${
                  isDark ? 'text-gold-400 hover:text-gold-300' : 'text-navy-900 hover:text-navy-950'
                }`}
              >
                {showCategoryPicker
                  ? '▼ Hide Category Preferences'
                  : `► Customize Alerts (${selectedCategoryIds.length}/${categories.length} selected)`}
              </button>

              {showCategoryPicker && (
                <div
                  className={`mt-2 p-2.5 rounded-lg border text-xs grid grid-cols-1 sm:grid-cols-2 gap-1.5 transition-all ${
                    isDark
                      ? 'bg-navy-900/90 border-navy-800 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {categories.map((cat) => (
                    <label
                      key={cat.id}
                      className="flex items-center gap-2 cursor-pointer py-1 px-1.5 rounded hover:bg-white/5"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategoryIds.includes(cat.id)}
                        onChange={() => toggleCategory(cat.id)}
                        className="rounded border-slate-400 text-gold-500 focus:ring-gold-500 w-3.5 h-3.5"
                      />
                      <span className="truncate text-[11px] font-medium">{cat.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Explicit Consent Checkbox */}
          <div className="flex items-start gap-2 pt-1">
            <input
              id={`consent-${variant}`}
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 rounded border-slate-400 text-gold-500 focus:ring-gold-500 w-3.5 h-3.5"
            />
            <label
              htmlFor={`consent-${variant}`}
              className={`text-[11px] leading-tight cursor-pointer ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              I agree to receive communications in accordance with Kenya Data Protection Act 2019. You can unsubscribe at any time.
            </label>
          </div>

          {errorMessage && (
            <div
              className={`flex items-center gap-1.5 text-xs pt-1 ${
                isDark ? 'text-red-400' : 'text-red-600'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </form>
      )}
    </div>
  );
}

