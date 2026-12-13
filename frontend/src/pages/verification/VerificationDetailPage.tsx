import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { verificationApi } from '../../services/api';
import { VerificationRequest } from '../../types';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import VerificationStatusBadge from '../../components/verification/VerificationStatusBadge';
import VerificationDisclaimer from '../../components/verification/VerificationDisclaimer';
import { ArrowLeft, Clock, ShieldCheck, CheckCircle2, XCircle, AlertTriangle, ExternalLink, ListChecks } from 'lucide-react';

export default function VerificationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [record, setRecord] = useState<VerificationRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      try {
        const res = await verificationApi.getById(id);
        if (res.data) {
          setRecord(res.data);
        }
      } catch (err) {
        console.error('Failed to load verification:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-navy-900 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <div className="flex-1 max-w-4xl mx-auto p-8 text-center">
          <p className="text-slate-600 mb-4">Verification record not found.</p>
          <Link to="/verify" className="text-xs font-bold text-navy-900 hover:underline">
            Back to Verify
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const status = record.status || record.verificationStatus || 'REQUIRES_VERIFICATION';
  const claimText = record.claim_text || record.queryText || '';
  const summaryText = record.summary || record.analysisSummary;
  const createdAt = record.created_at || record.createdAt;
  const confidenceLabel = record.confidence
    ? record.confidence
    : typeof record.verificationConfidence === 'number'
    ? `${Math.round(record.verificationConfidence)}%`
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/verify"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Verification Engine
          </Link>
          <Link
            to="/verify/history"
            className="text-xs font-semibold text-navy-900 hover:underline"
          >
            View History
          </Link>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <VerificationStatusBadge status={status} />
              {confidenceLabel && (
                <span className="text-xs font-bold text-slate-600">
                  Confidence: {confidenceLabel}
                </span>
              )}
            </div>
            {createdAt && (
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {new Date(createdAt).toLocaleString()}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Target Claim</h2>
            <p className="text-lg font-bold text-slate-900 leading-snug">{claimText}</p>
            {(record.source_url || record.source_title) && (
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 pt-1">
                {record.source_title && <span>Source: {record.source_title}</span>}
                {record.source_url && (
                  <a
                    href={record.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-navy-900 font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Reference Link <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>

          {record.is_opinion_or_speculation && (
            <div className="p-3.5 bg-purple-50 border border-purple-200 rounded-xl flex items-start gap-2.5 text-xs text-purple-900">
              <AlertTriangle className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
              <span>This submission appears to contain subjective opinion or speculation rather than solely verifiable factual assertions.</span>
            </div>
          )}

          {summaryText && (
            <div className="p-5 bg-navy-50 border border-navy-200 rounded-xl space-y-2">
              <h3 className="text-xs font-bold text-navy-950 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-gold-500" />
                Gemini 2.5 Flash Synthesis
              </h3>
              <p className="text-xs sm:text-sm text-navy-900 leading-relaxed whitespace-pre-line">
                {summaryText}
              </p>
            </div>
          )}

          {record.supporting_information && record.supporting_information.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Supporting Information
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                {record.supporting_information.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
          )}

          {record.contradictory_information && record.contradictory_information.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-red-800 uppercase tracking-wider flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-red-600" />
                Contradictory Information
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                {record.contradictory_information.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
          )}

          {record.missing_context && record.missing_context.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Missing Context
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                {record.missing_context.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
          )}

          {record.recommended_verification && record.recommended_verification.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <ListChecks className="w-4 h-4 text-navy-700" />
                Recommended Verification Steps
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                {record.recommended_verification.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>
          )}

          {record.sourceCitations && record.sourceCitations.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Canonical Source Citations
              </h3>
              <div className="space-y-2">
                {record.sourceCitations.map((src, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{src.title}</p>
                      <span className="text-[10px] text-emerald-700 font-semibold">{src.reliability}</span>
                    </div>
                    {src.url && (
                      <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-navy-900 font-bold hover:underline inline-flex items-center gap-1">
                        View <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {record.limitations && (
            <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span className="font-semibold">Limitations:</span> {record.limitations}
            </p>
          )}
        </div>

        <VerificationDisclaimer />
      </main>
    </div>
  );
}
