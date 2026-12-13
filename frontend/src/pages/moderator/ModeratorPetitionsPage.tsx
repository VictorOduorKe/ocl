import React, { useState, useEffect } from 'react';
import { Vote, RefreshCw, CheckCircle2 } from 'lucide-react';
import { moderatorApi } from '../../services/api';

interface ModeratorPetitionItem {
  id: number;
  title: string;
  category?: string;
  county?: string;
  status: string;
  creator_name?: string;
  signature_count?: number;
  target_signatures?: number;
  created_at: string;
}

export default function ModeratorPetitionsPage() {
  const [petitions, setPetitions] = useState<ModeratorPetitionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPetitions = async () => {
    try {
      setLoading(true);
      const res = await moderatorApi.getPetitions();
      if (res?.success) {
        setPetitions(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPetitions();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
            Petition Moderation
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Review citizen petitions for community guidelines compliance before public signature collection.
          </p>
        </div>

        <button
          onClick={fetchPetitions}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors shadow-2xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-stone-500" />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-4 border-purple-900 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : petitions.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-stone-200 p-8 shadow-xs">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
          <h2 className="text-base font-bold text-navy-950">No Pending Petitions</h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
            All submitted citizen petitions have been processed.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs divide-y divide-stone-100">
          {petitions.map((p) => (
            <div key={p.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/50">
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                    {p.status}
                  </span>
                  <span className="text-xs text-stone-500">
                    {p.category} • {p.county || 'Nationwide'}
                  </span>
                  <span className="text-xs text-stone-400">
                    {new Date(p.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-navy-950 truncate">{p.title}</h3>
                <p className="text-xs text-stone-500">
                  Author: <span className="font-semibold text-stone-700">{p.creator_name || 'Citizen'}</span> • Signatures: <span className="font-mono font-bold text-purple-900">{p.signature_count ?? 0} / {p.target_signatures ?? 1000}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-stone-500 bg-stone-100 px-2.5 py-1 rounded">
                  Moderated
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
