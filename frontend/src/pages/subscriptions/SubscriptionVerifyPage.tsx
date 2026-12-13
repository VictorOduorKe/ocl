import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { newsletterApi } from '../../services/api';
import { CheckCircle2, AlertCircle, Mail, ArrowRight, ShieldCheck } from 'lucide-react';

export default function SubscriptionVerifyPage() {
  const { token } = useParams<{ token: string }>();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const [unsubscribeToken, setUnsubscribeToken] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setSuccess(false);
      setMessage('Invalid or missing verification token.');
      return;
    }

    newsletterApi
      .verify(token)
      .then((res) => {
        setSuccess(true);
        setMessage(
          res.message || 'Your email subscription has been successfully confirmed and activated!'
        );
        if (res.data?.unsubscribe_token) {
          setUnsubscribeToken(res.data.unsubscribe_token);
        }
      })
      .catch((err: any) => {
        setSuccess(false);
        setMessage(
          err.message ||
            err.data?.message ||
            'Verification failed or the token has expired. Please subscribe again.'
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-6">
          {loading ? (
            <div className="space-y-4 py-8">
              <div className="w-12 h-12 rounded-full border-4 border-gold-500 border-t-transparent animate-spin mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                Verifying your subscription...
              </p>
            </div>
          ) : success ? (
            <div className="space-y-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h1 className="text-2xl font-extrabold text-navy-950">
                Subscription Confirmed!
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Protected by Double Opt-in Protocol</span>
              </div>
              <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/"
                  className="px-5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-950 transition-colors shadow-xs"
                >
                  Return to Home
                </Link>
                {unsubscribeToken && (
                  <Link
                    to={`/subscriptions/manage/${unsubscribeToken}`}
                    className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
                  >
                    Manage Preferences
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-10 h-10" />
              </div>
              <h1 className="text-2xl font-extrabold text-navy-950">
                Verification Failed
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
              <div className="pt-4">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-950 transition-colors shadow-xs"
                >
                  <span>Go to Homepage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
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

