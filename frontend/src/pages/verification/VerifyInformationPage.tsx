import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, History, AlertCircle, Loader2, Send, LogIn } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import VerificationDisclaimer from '../../components/verification/VerificationDisclaimer';
import { verificationApi } from '../../services/api';
import { KENYAN_COUNTIES } from '../../constants/alertConstants';
import { useAuth } from '../../context/AuthContext';

export default function VerifyInformationPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [queryText, setQueryText] = useState('');
  const [contextInformation, setContextInformation] = useState('');
  const [county, setCounty] = useState('Nairobi');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage('');

    if (!isAuthenticated) {
      setErrorMessage('Please sign in to run and save AI fact-checks.');
      return;
    }

    if (!queryText.trim()) {
      setErrorMessage('Please enter the statement or news claim you want to fact-check.');
      return;
    }

    setLoading(true);
    try {
      const res = await verificationApi.verifyClaim({
        claimText: queryText.trim(),
        queryText: queryText.trim(),
        contextInformation: contextInformation.trim() || undefined,
        county,
      });

      if (res.data?.id) {
        navigate(`/verify/${res.data.id}`);
      } else {
        setErrorMessage('Verification request could not be processed.');
      }
    } catch (err: any) {
      if (err?.status === 401) {
        setErrorMessage('Your session has expired. Please sign in to run AI fact-checks.');
      } else {
        setErrorMessage(err.message || 'Error occurred during verification analysis.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                AI Fact-Checking Engine
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Powered by Google Gemini 2.5 Flash and canonical Kenyan institutional sources.
              </p>
            </div>
          </div>
          <Link
            to="/verify/history"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-200 border border-slate-300"
          >
            <History className="w-3.5 h-3.5" /> Past Checks
          </Link>
        </div>

        <VerificationDisclaimer />

        {!isAuthenticated && (
          <div className="p-4 bg-navy-50 border border-navy-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-navy-900">
            <span>Sign in with your citizen account to submit claims and keep a verification history.</span>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-navy-900 text-white font-semibold rounded-lg hover:bg-navy-950 shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 text-gold-400" />
              Sign In
            </Link>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Claim or Statement to Verify
            </label>
            <textarea
              rows={4}
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="e.g. 'Nairobi County has suspended all business single business permits for Q4 2026'..."
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Applicable County Jurisdiction
              </label>
              <select
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
              >
                {KENYAN_COUNTIES.filter(c => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Source URL or Citation (Optional)
              </label>
              <input
                type="text"
                value={contextInformation}
                onChange={(e) => setContextInformation(e.target.value)}
                placeholder="e.g. WhatsApp viral message / Twitter link"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 bg-navy-900 text-white font-bold text-sm rounded-xl hover:bg-navy-950 transition-colors border-b-2 border-gold-500 shadow-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-gold-400" />
                  Running Gemini 2.5 Verification...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-gold-400" />
                  Run AI Verification
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
