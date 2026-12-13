import React, { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle2 } from 'lucide-react';
import { moderatorApi } from '../../services/api';

interface LegislativeFeedbackItem {
  id: number;
  bill_title?: string;
  bill_number?: string;
  stance: string;
  comment: string;
  citizen_name?: string;
  status: string;
  created_at: string;
}

export default function ModeratorLegislativePage() {
  const [feedback, setFeedback] = useState<LegislativeFeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const res = await moderatorApi.getLegislative();
      if (res?.success) {
        setFeedback(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
            Legislative Feedback Moderation
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Review public comments and testimonies submitted by citizens on active bills and policy drafts.
          </p>
        </div>

        <button
          onClick={fetchFeedback}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors shadow-2xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-stone-500" />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : feedback.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-stone-200 p-8 shadow-xs">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
          <h2 className="text-base font-bold text-navy-950">No Submissions Pending Review</h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
            All citizen testimonies and policy feedback submissions have been moderated.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs divide-y divide-stone-100">
          {feedback.map((item) => (
            <div key={item.id} className="p-4 sm:p-5 space-y-2 hover:bg-stone-50/50">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-navy-900">{item.bill_title || 'Legislative Draft'}</span>
                  <span className="text-stone-400 font-mono">{item.bill_number}</span>
                  <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                    item.stance === 'SUPPORT' ? 'bg-emerald-100 text-emerald-800' :
                    item.stance === 'OPPOSE' ? 'bg-red-100 text-red-800' : 'bg-stone-100 text-stone-800'
                  }`}>
                    {item.stance}
                  </span>
                </div>
                <span className="text-stone-400">{new Date(item.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-xs text-stone-700 italic bg-stone-50 p-2.5 rounded border border-stone-150">
                "{item.comment}"
              </p>
              <div className="text-[11px] text-stone-500 flex items-center justify-between">
                <span>Citizen: {item.citizen_name || 'Anonymous Citizen'}</span>
                <span className="font-mono text-blue-700 font-semibold">{item.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
