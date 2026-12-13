import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { verificationApi } from '../../services/api';
import { VerificationRequest } from '../../types';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import VerificationStatusBadge from '../../components/verification/VerificationStatusBadge';
import { ArrowLeft, Clock, ShieldCheck, Eye, AlertCircle, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function VerificationHistoryPage() {
  const { isAuthenticated } = useAuth();
  const [history, setHistory] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadHistory() {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }
      try {
        const res = await verificationApi.getHistory();
        if (res.data) {
          setHistory(res.data);
        }
      } catch (err: any) {
        setErrorMessage(err?.message || 'Failed to load verification history.');
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
        <Link
          to="/verify"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Verification Engine
        </Link>

        <div className="pb-4 border-b border-slate-200">
          <h1 className="text-2xl font-black text-slate-900">Verification History</h1>
          <p className="text-xs text-slate-500 mt-0.5">Catalog of community queries evaluated by Gemini 2.5 Flash.</p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 text-sm">Loading history...</div>
        ) : !isAuthenticated ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-900">Sign in required</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Sign in to view your saved fact-checking requests and analysis reports.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-navy-900 text-white text-xs font-semibold rounded-lg hover:bg-navy-950 border-b-2 border-gold-500"
            >
              <LogIn className="w-3.5 h-3.5 text-gold-400" /> Sign In
            </Link>
          </div>
        ) : errorMessage ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        ) : history.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-900">No verifications yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Submit your first claim or news statement for instant fact checking.
            </p>
            <Link
              to="/verify"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-navy-900 text-white text-xs font-semibold rounded-lg hover:bg-navy-950 border-b-2 border-gold-500"
            >
              Verify Information
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs divide-y divide-slate-100">
            {history.map((item) => {
              const status = item.status || item.verificationStatus || 'REQUIRES_VERIFICATION';
              const createdAt = item.created_at || item.createdAt;
              const claimTitle = item.claim_text || item.queryText || 'Verification request';
              return (
                <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <VerificationStatusBadge status={status} />
                      {createdAt && (
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {new Date(createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 truncate">{claimTitle}</h3>
                  </div>
                  <div>
                    <Link
                      to={`/verify/${item.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-200 border border-slate-300"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Analysis
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
