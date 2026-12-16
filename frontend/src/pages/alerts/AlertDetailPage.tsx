import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { alertApi } from '../../services/api';
import { CivicAlert } from '../../types';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AlertBadge from '../../components/alerts/AlertBadge';
import { ArrowLeft, MapPin, Clock, ShieldCheck } from 'lucide-react';
import { useSeoPageData } from '../../seo/SeoContext';
import SeoPageContent from '../../seo/SeoPageContent';

export default function AlertDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: initialAlert, setData: setSeoAlert } = useSeoPageData<CivicAlert>('alert');
  const matchingInitialAlert = String(initialAlert?.id ?? '') === id ? initialAlert : null;
  const [alert, setAlert] = useState<CivicAlert | null>(matchingInitialAlert);
  const [loading, setLoading] = useState(!matchingInitialAlert);

  useEffect(() => {
    async function loadAlert() {
      if (!id) return;
      try {
        const res = await alertApi.getAlertById(id);
        if (res.data) {
          setAlert(res.data);
          setSeoAlert(res.data);
        }
      } catch (err) {
        console.error('Failed to load alert:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAlert();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-navy-900 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!alert) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <div className="flex-1 page-container p-8 text-center">
          <p className="text-slate-600 mb-4">Alert not found.</p>
          <Link to="/alerts" className="text-xs font-bold text-navy-900 hover:underline">
            Back to Alerts Feed
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <main className="flex-1 page-container py-8 space-y-6">
        <Link
          to="/alerts"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Alerts Feed
        </Link>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <AlertBadge severity={alert.severity} />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{alert.category}</span>
            </div>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Published {new Date(alert.createdAt).toLocaleString()}
            </span>
          </div>

          <h1 className="text-2xl font-black text-slate-900">{alert.title}</h1>
          <SeoPageContent pageKey="alert_detail" />

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Executive Summary</p>
            <p className="text-sm text-slate-800 font-medium">{alert.summary}</p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Detailed Information</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {alert.content || alert.summary}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Jurisdiction</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {alert.county || 'National'}
              </span>
            </div>
            {alert.sourceAuthority && <div>
              <span className="text-slate-400 block mb-0.5">Issuing Authority</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1">
                {alert.sourceAuthority}
              </span>
            </div>}
            <div>
              <span className="text-slate-400 block mb-0.5">Integrity Verification</span>
              <span className={`font-semibold flex items-center gap-1 ${
                alert.verificationStatus === 'VERIFIED' ? 'text-emerald-700' : 'text-slate-700'
              }`}>
                <ShieldCheck className={`w-3.5 h-3.5 ${
                  alert.verificationStatus === 'VERIFIED' ? 'text-emerald-600' : 'text-slate-400'
                }`} />
                {alert.verificationStatus === 'VERIFIED' ? 'Verified' : 'Publication status not verified'}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
