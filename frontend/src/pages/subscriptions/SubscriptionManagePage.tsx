import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { newsletterApi } from '../../services/api';
import { SubscriptionCategory } from '../../types';
import {
  Mail,
  CheckCircle2,
  AlertCircle,
  Save,
  UserX,
  Shield,
  Layers,
  ArrowRight
} from 'lucide-react';

export default function SubscriptionManagePage() {
  const { token } = useParams<{ token: string }>();
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [allCategories, setAllCategories] = useState<SubscriptionCategory[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [updating, setUpdating] = useState(false);
  const [unsubscribing, setUnsubscribing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setFeedback({ type: 'error', message: 'Missing unsubscribe token.' });
      return;
    }

    newsletterApi
      .getPreferences(token)
      .then((res) => {
        const data = res.data;
        setEmail(data.email);
        setStatus(data.status);
        setSelectedIds(data.subscribed_category_ids || []);
        setAllCategories(data.all_categories || []);
      })
      .catch((err: any) => {
        setFeedback({
          type: 'error',
          message:
            err.message ||
            err.data?.message ||
            'Unable to load subscription preferences. The link may be expired.'
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token]);

  const toggleCategory = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((cId) => cId !== id) : [...prev, id]
    );
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setUpdating(true);
    setFeedback(null);
    try {
      const res = await newsletterApi.updatePreferences(token, { category_ids: selectedIds });
      setFeedback({
        type: 'success',
        message: res.message || 'Your subscription categories have been updated.'
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || err.data?.message || 'Failed to update preferences.'
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleUnsubscribe = async () => {
    if (!token) return;
    if (!window.confirm('Are you sure you wish to completely unsubscribe from all communications?')) {
      return;
    }

    setUnsubscribing(true);
    setFeedback(null);
    try {
      const res = await newsletterApi.unsubscribe(token, 'User requested complete unsubscription');
      setStatus('UNSUBSCRIBED');
      setSelectedIds([]);
      setFeedback({
        type: 'success',
        message: res.message || 'You have been successfully unsubscribed from all communications.'
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || err.data?.message || 'Failed to unsubscribe.'
      });
    } finally {
      setUnsubscribing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="border-b border-slate-100 pb-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-50 text-navy-900 border border-navy-200 text-xs font-bold mb-3">
              <Mail className="w-3.5 h-3.5 text-gold-600" />
              Citizen Email Preferences
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
              Manage Your Subscription
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Select which categories of public alerts and organisational updates you wish to receive.
            </p>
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

          {loading ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent animate-spin rounded-full mx-auto" />
              <p className="text-sm text-slate-500">Loading your subscription details...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Subscriber Summary Card */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-slate-500 font-semibold block">Subscriber Email</span>
                  <span className="text-sm font-bold text-navy-950">{email}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">Subscription Status</span>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                      status === 'ACTIVE'
                        ? 'bg-emerald-100 text-emerald-800'
                        : status === 'UNSUBSCRIBED'
                        ? 'bg-slate-200 text-slate-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {status}
                  </span>
                </div>
              </div>

              {/* Preferences Form */}
              <form onSubmit={handleUpdate} className="space-y-4">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Active Topic Subscriptions
                </label>

                <div className="space-y-2">
                  {allCategories.map((cat) => (
                    <div
                      key={cat.id}
                      onClick={() => toggleCategory(cat.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                        selectedIds.includes(cat.id)
                          ? 'bg-gold-50/40 border-gold-400'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(cat.id)}
                        onChange={() => toggleCategory(cat.id)}
                        className="mt-1 rounded border-slate-300 text-gold-600 focus:ring-gold-500 w-4 h-4"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-navy-950">{cat.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {cat.slug}
                          </span>
                        </div>
                        {cat.description && (
                          <p className="text-xs text-slate-600 mt-0.5">{cat.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={updating}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-950 text-white text-xs font-bold transition-colors shadow-xs flex items-center justify-center gap-2 border-b-2 border-gold-500 disabled:opacity-50"
                  >
                    {updating ? (
                      <span className="animate-spin mr-1">↻</span>
                    ) : (
                      <Save className="w-4 h-4 text-gold-400" />
                    )}
                    <span>Save Preference Changes</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleUnsubscribe}
                    disabled={unsubscribing || status === 'UNSUBSCRIBED'}
                    className="w-full sm:w-auto px-4 py-2 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <UserX className="w-4 h-4" />
                    <span>Unsubscribe from All</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

