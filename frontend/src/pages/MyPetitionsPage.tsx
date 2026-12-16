import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CalendarDays, RotateCcw, Vote } from 'lucide-react';
import { participationApi } from '../services/api';

interface PetitionParticipation {
  id: number;
  petition_id: number;
  signed_at: string;
  petition: {
    id: number;
    title: string;
    summary: string;
    category: string;
    county: string | null;
    status: string;
  };
}

interface Pagination {
  page: number;
  total: number;
  totalPages: number;
}

export default function MyPetitionsPage() {
  const [participations, setParticipations] = useState<PetitionParticipation[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadParticipations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await participationApi.getMyPetitions({ page, limit: 10 });
      if (!response.success || !Array.isArray(response.data)) {
        throw new Error(response.message || 'The petition participation response was invalid.');
      }

      setParticipations(response.data);
      setPagination(response.pagination || { page: 1, total: response.data.length, totalPages: 1 });
    } catch (requestError: any) {
      setError(requestError.message || 'We could not load your petition activity.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadParticipations();
  }, [loadParticipations]);

  const formatDate = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold-700">Citizen Workspace</p>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900">My Petitions</h1>
            <p className="mt-1 text-sm text-slate-600">
              Petitions you have signed, with links to their current public status.
            </p>
          </div>
          <Link
            to="/participate/petitions"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-navy-200 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-navy-50"
          >
            Browse petitions <ArrowRight className="h-4 w-4" />
          </Link>
        </header>

        {loading ? (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600" role="status">
            Loading your petition activity…
          </p>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
            <AlertCircle className="mx-auto h-7 w-7 text-red-600" />
            <p className="mt-2 text-sm font-semibold text-slate-900">Could not load petition activity</p>
            <p className="mt-1 text-sm text-slate-600">{error}</p>
            <button
              type="button"
              onClick={loadParticipations}
              className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-950"
            >
              <RotateCcw className="h-4 w-4" /> Try again
            </button>
          </div>
        ) : participations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Vote className="mx-auto h-9 w-9 text-slate-400" />
            <h2 className="mt-3 text-base font-bold text-slate-900">No petition activity yet</h2>
            <p className="mt-1 text-sm text-slate-600">Petitions you sign will appear here.</p>
            <Link
              to="/participate/petitions"
              className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-950"
            >
              Explore petitions
            </Link>
          </div>
        ) : (
          <>
            <ul className="space-y-3">
              {participations.map((participation) => (
                <li key={participation.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gold-700">
                        {participation.petition.category} · {participation.petition.status.replace(/_/g, ' ')}
                      </p>
                      <h2 className="mt-1 text-base font-bold text-slate-900">
                        <Link
                          to={`/participate/petitions/${participation.petition.id}`}
                          className="hover:text-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                        >
                          {participation.petition.title}
                        </Link>
                      </h2>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{participation.petition.summary}</p>
                    </div>
                    <div className="shrink-0 text-sm text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4" />
                        Signed {formatDate(participation.signed_at)}
                      </span>
                      {participation.petition.county && (
                        <p className="mt-1 text-right">{participation.petition.county}</p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-sm">
                <span className="text-slate-600">{pagination.total} petition(s) signed</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="min-h-10 rounded-lg border border-slate-300 px-3 font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span aria-live="polite">{pagination.page} / {pagination.totalPages}</span>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))}
                    className="min-h-10 rounded-lg border border-slate-300 px-3 font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
