import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Check,
  AlertCircle,
  Loader2,
  BellOff,
  Sliders,
  ArrowRight,
  LogOut
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { subscriptionApi } from '../services/api';
import { EmailSubscriber, SubscriptionCategory } from '../types';

export default function SubscriptionManagePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(true);
  const [subscriber, setSubscriber] = useState<EmailSubscriber | null>(null);
  const [categories, setCategories] = useState<SubscriptionCategory[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [saving, setSaving] = useState(false);
  const [unsubscribing, setUnsubscribing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [unsubscribed, setUnsubscribed] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadPreferences() {
      if (!token) {
        if (isMounted) {
          setErrorMessage('No management token provided in your request link.');
          setLoading(false);
        }
        return;
      }

      try {
        const res = await subscriptionApi.getPreferences(token);
        if (isMounted && res.data) {
          setSubscriber(res.data.subscriber);
          setCategories(res.data.categories || []);
          setSelectedIds(res.data.selected_category_ids || []);
          if (res.data.subscriber?.status === 'UNSUBSCRIBED') {
            setUnsubscribed(true);
          }
        }
      } catch (err: any) {
        if (isMounted) {
          setErrorMessage(err.message || 'Unable to retrieve subscriber preferences.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadPreferences();
    return () => {
      isMounted = false;
    };
  }, [token]);

  function toggleCategory(catId: number) {
    if (selectedIds.includes(catId)) {
      setSelectedIds(selectedIds.filter((id) => id !== catId));
    } else {
      setSelectedIds([...selectedIds, catId]);
    }
  }

  async function handleSavePreferences(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;

    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await subscriptionApi.updatePreferences({
        token,
        category_ids: selectedIds
      });

      if (res.success) {
        setSuccessMessage(res.message || 'Preferences updated successfully.');
      } else {
        setErrorMessage(res.message || 'Failed to update preferences.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while saving your preferences.');
    } finally {
      setSaving(false);
    }
  }

  async function handleUnsubscribeAll() {
    if (!token) return;
    if (!window.confirm('Are you sure you wish to unsubscribe from all email alerts and updates?')) {
      return;
    }

    setUnsubscribing(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await subscriptionApi.unsubscribe(token, 'Citizen self-service unsubscribe');
      if (res.success) {
        setUnsubscribed(true);
        setSelectedIds([]);
        setSuccessMessage(res.message || 'You have been successfully unsubscribed from all emails.');
      } else {
        setErrorMessage(res.message || 'Unable to process unsubscription.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to unsubscribe.');
    } finally {
      setUnsubscribing(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-gold-500 animate-spin mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                Loading your subscription profile...
              </p>
            </div>
          ) : errorMessage && !subscriber ? (
            <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
              <h2 className="text-xl font-bold text-navy-950">Profile Not Found</h2>
              <p className="text-sm text-slate-600">{errorMessage}</p>
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white font-semibold text-sm hover:bg-navy-950 transition-colors"
              >
                Return to Homepage
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="p-6 sm:p-8 bg-navy-950 text-white border-b-2 border-gold-500">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400 mb-2">
                  <Sliders className="w-4 h-4" />
                  <span>Public Engagement Portal</span>
                </div>
                <h1 className="text-2xl font-black tracking-tight">
                  Email Subscription Preferences
                </h1>
                <p className="text-xs text-slate-300 mt-1">
                  Managing alerts for: <span className="font-semibold text-white">{subscriber?.email}</span>
                </p>
              </div>

              {/* Status / Feedback messages */}
              <div className="p-6 sm:p-8 space-y-6">
                {successMessage && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>{successMessage}</div>
                  </div>
                )}

                {errorMessage && (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>{errorMessage}</div>
                  </div>
                )}

                {unsubscribed ? (
                  <div className="p-6 rounded-xl bg-slate-100 border border-slate-200 text-center space-y-4">
                    <BellOff className="w-12 h-12 text-slate-400 mx-auto" />
                    <h3 className="text-lg font-bold text-slate-800">
                      You are completely unsubscribed
                    </h3>
                    <p className="text-sm text-slate-600 max-w-md mx-auto">
                      Your address is suppressed and will not receive broadcast communications. If this was a mistake, you can re-select categories below to reactivate your subscription.
                    </p>
                  </div>
                ) : null}

                {/* Categories selector */}
                <form onSubmit={handleSavePreferences} className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-1">
                      Subscribed Alert Channels
                    </h3>
                    <p className="text-xs text-slate-500 mb-4">
                      Choose which categories of civic bulletins you wish to receive.
                    </p>

                    <div className="space-y-3">
                      {categories.map((cat) => {
                        const checked = selectedIds.includes(cat.id);
                        return (
                          <label
                            key={cat.id}
                            className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                              checked
                                ? 'bg-gold-50/40 border-gold-400 shadow-xs'
                                : 'bg-white border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCategory(cat.id)}
                              className="mt-1 h-4 w-4 rounded border-slate-300 text-gold-600 focus:ring-gold-500"
                            />
                            <div className="flex-1">
                              <span className="text-sm font-bold text-slate-900 block">
                                {cat.name}
                              </span>
                              {cat.description && (
                                <span className="text-xs text-slate-500 block mt-0.5">
                                  {cat.description}
                                </span>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-6">
                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-navy-900 text-white font-bold text-sm hover:bg-navy-950 focus:outline-none focus:ring-2 focus:ring-gold-500 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-gold-400" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        <span>Save Subscription Preferences</span>
                      )}
                    </button>

                    {!unsubscribed && (
                      <button
                        type="button"
                        onClick={handleUnsubscribeAll}
                        disabled={unsubscribing}
                        className="text-xs text-red-600 hover:text-red-700 font-semibold underline flex items-center gap-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Unsubscribe from all communications
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="bg-slate-50 p-4 border-t border-slate-200 text-center text-xs text-slate-500">
                <span>Kenya Data Protection Act 2019 • Right to Withdraw Consent at Any Time</span>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
