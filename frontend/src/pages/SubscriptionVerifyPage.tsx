import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, ShieldX, ArrowRight, Loader2, Mail } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { subscriptionApi } from '../services/api';
import { EmailSubscriber } from '../types';

export default function SubscriptionVerifyPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [expired, setExpired] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [subscriber, setSubscriber] = useState<EmailSubscriber | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function verifyToken() {
      if (!token) {
        if (isMounted) {
          setErrorMessage('No verification token provided in the link.');
          setLoading(false);
        }
        return;
      }

      try {
        const res = await subscriptionApi.verify(token);
        if (isMounted) {
          if (res.success) {
            setSuccess(true);
            setSubscriber(res.data);
          } else {
            setErrorMessage(res.message || 'Unable to verify subscription.');
          }
        }
      } catch (err: any) {
        if (isMounted) {
          if (err.status === 410) {
            setExpired(true);
            setErrorMessage(err.message || 'This verification link has expired (48 hour validity window).');
          } else {
            setErrorMessage(err.message || 'Verification token is invalid or has already been used.');
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    verifyToken();
    return () => {
      isMounted = false;
    };
  }, [token]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-6">
          {loading && (
            <div className="py-8 space-y-4">
              <Loader2 className="w-12 h-12 text-gold-500 animate-spin mx-auto" />
              <h2 className="text-xl font-bold text-navy-950">
                Verifying Your Subscription...
              </h2>
              <p className="text-sm text-slate-500">
                Validating cryptographic token against the sovereign registry.
              </p>
            </div>
          )}

          {!loading && success && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-navy-950">
                  Subscription Verified!
                </h2>
                <p className="text-sm text-slate-600">
                  Your email address <span className="font-semibold text-navy-900">{subscriber?.email}</span> has been confirmed. You will now receive verified civic updates.
                </p>
              </div>

              {subscriber?.categories && subscriber.categories.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2">
                  <span className="text-xs uppercase font-bold text-slate-500 tracking-wider block">
                    Active Channels Subscribed
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {subscriber.categories.map((c) => (
                      <span
                        key={c.id}
                        className="text-xs bg-navy-900 text-gold-300 font-semibold px-2.5 py-1 rounded-full"
                      >
                        {c.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white font-semibold text-sm hover:bg-navy-950 transition-colors"
                >
                  Return to Home
                  <ArrowRight className="w-4 h-4 text-gold-400" />
                </Link>
                <Link
                  to="/alerts"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
                >
                  View Alerts Feed
                </Link>
              </div>
            </div>
          )}

          {!loading && expired && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <AlertTriangle className="w-9 h-9" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-navy-950">
                  Verification Link Expired
                </h2>
                <p className="text-sm text-slate-600">
                  {errorMessage || 'For data security under the Kenya Data Protection Act, verification links expire after 48 hours.'}
                </p>
              </div>
              <div className="pt-2">
                <Link
                  to="/#footer-subscription"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gold-500 text-navy-950 font-bold text-sm hover:bg-gold-400 transition-colors shadow-sm"
                >
                  <Mail className="w-4 h-4" />
                  Subscribe Again
                </Link>
              </div>
            </div>
          )}

          {!loading && !success && !expired && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <ShieldX className="w-9 h-9" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-navy-950">
                  Verification Failed
                </h2>
                <p className="text-sm text-slate-600">
                  {errorMessage || 'This token could not be verified. It may have been used or invalidated.'}
                </p>
              </div>
              <div className="pt-2">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white font-semibold text-sm hover:bg-navy-950 transition-colors"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
