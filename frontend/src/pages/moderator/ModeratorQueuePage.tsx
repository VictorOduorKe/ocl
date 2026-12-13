import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, Eye, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';
import { moderatorApi } from '../../services/api';

interface QueueItem {
  id: number;
  reference: string;
  title: string;
  description: string;
  severity: string;
  is_sensitive?: number | boolean;
  county?: string;
  created_at: string;
}

export default function ModeratorQueuePage() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0 });

  const fetchQueue = async (page = 1) => {
    try {
      setLoading(true);
      const res = await moderatorApi.getQueue({ page, limit: 15 });
      if (res?.success) {
        setItems(res.data?.items || []);
        setPagination(res.data?.pagination || { page: 1, limit: 15, total: res.data?.items?.length || 0 });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue(1);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
              Triage Moderation Queue
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
              {pagination.total} Pending
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Prioritized listing of incoming reports awaiting initial triage, severity assessment, or escalation.
          </p>
        </div>

        <button
          onClick={() => fetchQueue(pagination.page)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors shadow-2xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-stone-500" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-stone-200 p-8 shadow-xs">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
          <h2 className="text-base font-bold text-navy-950">Queue is Clear</h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
            All submitted incident reports have been triaged by the moderation team.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs divide-y divide-stone-100">
          {items.map((item) => (
            <div key={item.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/60 transition-colors">
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-navy-900 bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                    {item.reference}
                  </span>
                  {item.severity === 'CRITICAL' && (
                    <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-red-100 text-red-800 border border-red-200 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" />
                      Critical
                    </span>
                  )}
                  {Boolean(item.is_sensitive) && (
                    <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                      Sensitive Case
                    </span>
                  )}
                  <span className="text-xs font-medium text-stone-600 bg-stone-100 px-2 py-0.5 rounded">
                    {item.county || 'National'}
                  </span>
                  <span className="text-[11px] text-stone-400">
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-navy-950 truncate">{item.title}</h3>
                <p className="text-xs text-stone-600 line-clamp-2">{item.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/admin/incidents/${item.reference}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold rounded-lg transition-colors shadow-2xs"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-200" />
                  <span>Review Report</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
