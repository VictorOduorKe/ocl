import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Vote,
  FileText,
  Calendar,
  Scale,
  CheckCircle2,
  XCircle,
  Plus,
  Eye,
  Building,
  MapPin,
  MessageSquare
} from 'lucide-react';
import { participationApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface PetitionAdminItem {
  id: number;
  title: string;
  creator_name?: string;
  creatorName?: string;
  creator?: {
    name?: string;
    fullName?: string;
  };
  county?: string;
  target_authority?: string;
  targetAuthority?: string;
  verified_signatures?: number;
  verifiedSignatures?: number;
  signature_count?: number;
  signatureCount?: number;
  quorum_requirement?: number;
  quorumRequirement?: number;
  total_signatures?: number;
  totalSignatures?: number;
  status: string;
}

interface HearingAdminItem {
  id: number;
  title: string;
  county: string;
  venue: string;
  hearing_date?: string;
  hearingDate?: string;
  start_time?: string;
  startTime?: string;
  end_time?: string;
  endTime?: string;
  status: string;
  cancellation_reason?: string;
}

interface LegislativeAdminItem {
  id: number;
  reference_code?: string;
  referenceCode?: string;
  bill_number?: string;
  title: string;
  summary: string;
  body_text?: string;
  level: string;
  category?: string;
  sponsoring_body?: string;
  feedback_deadline?: string;
  status: string;
  feedback_count?: number;
}

interface FeedbackQueueItem {
  id: number;
  title: string;
  feedback_text?: string;
  feedbackText?: string;
  content?: string;
  stance: string;
  status: string;
  county?: string;
  user_name?: string;
  userName?: string;
  user?: {
    fullName?: string;
    name?: string;
    county?: string;
  };
  created_at?: string;
  createdAt?: string;
}

interface ParticipationStats {
  petitions?: {
    pendingReview?: number;
    published?: number;
    quorumReached?: number;
    totalSignatures?: number;
    verifiedSignatures?: number;
  };
  hearings?: {
    total?: number;
    upcoming?: number;
    countiesCovered?: number;
  };
  feedback?: {
    pendingModeration?: number;
    published?: number;
  };
}

export default function AdminParticipationPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const isLiaison = Boolean(user?.isCountyLiaison || (user as any)?.is_county_liaison);
  const liaisonCounty = user?.assignedCounty || (user as any)?.liaison_county;

  const [activeTab, setActiveTab] = useState<'petitions' | 'hearings' | 'legislation'>('petitions');
  const [stats, setStats] = useState<ParticipationStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Petitions state
  const [petitions, setPetitions] = useState<PetitionAdminItem[]>([]);
  const [rejectModalOpen, setRejectModalOpen] = useState<boolean>(false);
  const [selectedPetition, setSelectedPetition] = useState<PetitionAdminItem | null>(null);
  const [rejectReason, setRejectReason] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  // Hearings state
  const [hearings, setHearings] = useState<HearingAdminItem[]>([]);

  // Legislation state
  const [legItems, setLegItems] = useState<LegislativeAdminItem[]>([]);
  const [selectedLegItem, setSelectedLegItem] = useState<LegislativeAdminItem | null>(null);
  const [feedbackQueue, setFeedbackQueue] = useState<FeedbackQueueItem[]>([]);
  const [createBillModalOpen, setCreateBillModalOpen] = useState<boolean>(false);
  const [billForm, setBillForm] = useState({
    reference_code: '',
    title: '',
    summary: '',
    body_text: '',
    category: 'Healthcare',
    level: 'NATIONAL',
    sponsoring_body: '',
    feedback_deadline: ''
  });

  const fetchStats = async () => {
    try {
      const res = await participationApi.getParticipationStats();
      if (res.data) setStats(res.data);
    } catch {
      // ignore
    }
  };

  const fetchPetitions = async () => {
    try {
      setLoading(true);
      const res = await participationApi.listPetitions({ limit: 50 });
      const items = Array.isArray(res.data) ? res.data : (res.data?.data || res.petitions || []);
      setPetitions(items);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch petitions');
    } finally {
      setLoading(false);
    }
  };

  const fetchHearings = async () => {
    try {
      setLoading(true);
      const res = await participationApi.listHearings({ limit: 50 });
      const items = Array.isArray(res.data) ? res.data : (res.data?.data || res.hearings || []);
      setHearings(items);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch hearings');
    } finally {
      setLoading(false);
    }
  };

  const fetchLegislation = async () => {
    try {
      setLoading(true);
      const res = await participationApi.listLegislativeItems({ limit: 50 });
      const items = Array.isArray(res.data) ? res.data : (res.data?.data || res.items || []);
      setLegItems(items);
      if (items.length > 0) {
        setSelectedLegItem(items[0]);
        const fbRes = await participationApi.listFeedback(items[0].id, { limit: 50 });
        const fbItems = Array.isArray(fbRes.data) ? fbRes.data : (fbRes.data?.data || []);
        setFeedbackQueue(fbItems);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch legislation');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    if (activeTab === 'petitions') fetchPetitions();
    if (activeTab === 'hearings') fetchHearings();
    if (activeTab === 'legislation') fetchLegislation();
  }, [activeTab]);

  const handleModeratePetition = async (petitionId: number, newStatus: string, reason: string | null = null) => {
    try {
      setActionLoading(true);
      await participationApi.moderatePetition(petitionId, { status: newStatus, reason: reason ?? undefined });
      fetchPetitions();
      fetchStats();
      if (rejectModalOpen) {
        setRejectModalOpen(false);
        setSelectedPetition(null);
        setRejectReason('');
      }
    } catch (err: any) {
      alert(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleModerateFeedback = async (feedbackId: number, newStatus: string) => {
    try {
      setActionLoading(true);
      await participationApi.moderateFeedback(feedbackId, { status: newStatus });
      if (selectedLegItem) {
        const fbRes = await participationApi.listFeedback(selectedLegItem.id, { limit: 50 });
        const fbItems = Array.isArray(fbRes.data) ? fbRes.data : (fbRes.data?.data || []);
        setFeedbackQueue(fbItems);
      }
      fetchStats();
    } catch (err: any) {
      alert(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSelectBill = async (bill: LegislativeAdminItem) => {
    setSelectedLegItem(bill);
    try {
      const fbRes = await participationApi.listFeedback(bill.id, { limit: 50 });
      const fbItems = Array.isArray(fbRes.data) ? fbRes.data : (fbRes.data?.data || []);
      setFeedbackQueue(fbItems);
    } catch {
      setFeedbackQueue([]);
    }
  };

  const handleCreateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await participationApi.createLegislativeItem(billForm);
      setCreateBillModalOpen(false);
      setBillForm({
        reference_code: '',
        title: '',
        summary: '',
        body_text: '',
        category: 'Healthcare',
        level: 'NATIONAL',
        sponsoring_body: '',
        feedback_deadline: ''
      });
      fetchLegislation();
      fetchStats();
    } catch (err: any) {
      alert(err.message || 'Failed to create bill');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 mb-1.5">
            <Vote className="w-3.5 h-3.5" />
            <span>Milestone 15 — Civic Participation & Petitions</span>
          </div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
            Participation Administration & Oversight
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Manage citizen petitions, schedule county budget hearings, and moderate citizen legislative submissions.
          </p>
        </div>
      </div>

      {/* KPI Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs font-medium text-stone-500">Petitions Pending Review</span>
            <div className="text-2xl font-bold text-amber-700 mt-1">
              {stats.petitions?.pendingReview ?? 0}
            </div>
            <span className="text-[11px] text-stone-400">
              {stats.petitions?.published ?? 0} published • {stats.petitions?.quorumReached ?? 0} quorum reached
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs font-medium text-stone-500">Total Signatures Tracked</span>
            <div className="text-2xl font-bold text-stone-900 mt-1">
              {stats.petitions?.totalSignatures ?? 0}
            </div>
            <span className="text-[11px] text-emerald-700 font-medium">
              {stats.petitions?.verifiedSignatures ?? 0} verified quorums
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs font-medium text-stone-500">Scheduled Budget Hearings</span>
            <div className="text-2xl font-bold text-blue-900 mt-1">
              {stats.hearings?.total ?? hearings.length}
            </div>
            <span className="text-[11px] text-stone-400">
              {stats.hearings?.upcoming ?? 0} upcoming across {stats.hearings?.countiesCovered ?? 0} counties
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs font-medium text-stone-500">Feedback Pending Moderation</span>
            <div className="text-2xl font-bold text-amber-700 mt-1">
              {stats.feedback?.pendingModeration ?? 0}
            </div>
            <span className="text-[11px] text-stone-400">
              {stats.feedback?.published ?? 0} published citizen inputs
            </span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="border-b border-stone-200 px-6 pt-3 flex items-center gap-6 text-xs sm:text-sm overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('petitions')}
            className={`pb-3 font-semibold transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'petitions'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Petitions Queue ({petitions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('hearings')}
            className={`pb-3 font-semibold transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'hearings'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Budget Hearings ({hearings.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('legislation')}
            className={`pb-3 font-semibold transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'legislation'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Legislative Feedback Moderation</span>
          </button>
        </div>

        {/* Tab 1: Petitions Queue */}
        {activeTab === 'petitions' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span>Review citizen submissions, verify target authorities, and publish to official ballot.</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500 bg-stone-50/50">
                    <th className="py-2.5 px-3 font-semibold">Petition</th>
                    <th className="py-2.5 px-3 font-semibold">County & Target</th>
                    <th className="py-2.5 px-3 font-semibold">Quorum Progress</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {petitions.map((p) => {
                    const isDraft = p.status === 'DRAFT' || p.status === 'SUBMITTED' || p.status === 'PENDING_REVIEW';
                    const verifiedCount = p.verified_signatures ?? p.verifiedSignatures ?? p.signature_count ?? p.signatureCount ?? 0;
                    const quorumReq = p.quorum_requirement ?? p.quorumRequirement ?? 50;
                    const totalSigners = p.total_signatures ?? p.totalSignatures ?? p.signature_count ?? p.signatureCount ?? 0;
                    const author = p.creator_name || p.creatorName || p.creator?.name || p.creator?.fullName || 'Citizen';

                    return (
                      <tr key={p.id} className="hover:bg-stone-50/50 transition-colors">
                        <td className="py-3 px-3 max-w-xs">
                          <div className="font-bold text-stone-900 line-clamp-1">{p.title}</div>
                          <div className="text-[11px] text-stone-500">By {author}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-stone-800">{p.county || 'National'}</div>
                          <div className="text-[11px] text-stone-500 truncate max-w-[180px]">{p.target_authority || p.targetAuthority}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-stone-900">
                            {verifiedCount} / {quorumReq}
                          </div>
                          <div className="text-[11px] text-stone-400">{totalSigners} total signers</div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                              p.status === 'PUBLISHED'
                                ? 'bg-blue-100 text-blue-800'
                                : p.status === 'QUORUM_REACHED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : p.status === 'REJECTED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {isDraft && (
                              <>
                                <button
                                  type="button"
                                  disabled={actionLoading}
                                  onClick={() => handleModeratePetition(p.id, 'PUBLISHED')}
                                  className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-medium transition-colors"
                                >
                                  Publish
                                </button>
                                <button
                                  type="button"
                                  disabled={actionLoading}
                                  onClick={() => {
                                    setSelectedPetition(p);
                                    setRejectModalOpen(true);
                                  }}
                                  className="px-2.5 py-1 border border-red-300 text-red-700 hover:bg-red-50 rounded font-medium transition-colors"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            <Link
                              to={`/participate/petitions/${p.id}`}
                              className="px-2 py-1 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded inline-flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Hearings */}
        {activeTab === 'hearings' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span>County liaison hearings schedule under PFM Act 2012.</span>
              <Link
                to="/participate/hearings"
                className="text-emerald-700 font-semibold hover:underline"
              >
                Go to Public Calendar &rarr;
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500 bg-stone-50/50">
                    <th className="py-2.5 px-3 font-semibold">Title & Venue</th>
                    <th className="py-2.5 px-3 font-semibold">County</th>
                    <th className="py-2.5 px-3 font-semibold">Date & Time</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {hearings.map((h) => {
                    const isCancelled = h.status === 'CANCELLED';
                    const hearingDate = h.hearing_date || h.hearingDate;
                    const startTime = h.start_time || h.startTime || '09:00';
                    const endTime = h.end_time || h.endTime || '13:00';

                    return (
                      <tr key={h.id} className="hover:bg-stone-50/50 transition-colors">
                        <td className="py-3 px-3 max-w-sm">
                          <div className="font-bold text-stone-900">{h.title}</div>
                          <div className="text-[11px] text-stone-500 truncate">{h.venue}</div>
                        </td>
                        <td className="py-3 px-3 font-medium text-stone-800">{h.county}</td>
                        <td className="py-3 px-3 text-stone-600">
                          <div>{hearingDate ? new Date(hearingDate).toLocaleDateString() : 'TBA'}</div>
                          <div className="text-[11px] text-stone-400">{startTime} - {endTime}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                              isCancelled
                                ? 'bg-red-100 text-red-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {h.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Legislation */}
        {activeTab === 'legislation' && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Legislative Oversight Desk</h3>
                <p className="text-xs text-stone-500">Register new bills and moderate incoming citizen memoranda.</p>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setCreateBillModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Register New Bill</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Bills List */}
              <div className="lg:col-span-5 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                  Select Bill to Inspect Feedback
                </span>
                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {legItems.map((b) => {
                    const isSelected = selectedLegItem?.id === b.id;
                    const refCode = b.reference_code || b.referenceCode || b.bill_number || `LEG-${b.id}`;

                    return (
                      <div
                        key={b.id}
                        onClick={() => handleSelectBill(b)}
                        className={`cursor-pointer p-3 rounded-lg border text-xs space-y-1 transition-all ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-50/20 ring-1 ring-emerald-600'
                            : 'border-stone-200 bg-white hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-emerald-800">{refCode}</span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] bg-stone-100 text-stone-600">{b.level}</span>
                        </div>
                        <div className="font-bold text-stone-900 line-clamp-1">{b.title}</div>
                        <div className="text-[11px] text-stone-500 flex items-center justify-between">
                          <span>{b.sponsoring_body || 'Parliament'}</span>
                          <span className="text-emerald-700 font-semibold">{b.feedback_count ?? 0} submissions</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Moderation Queue */}
              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                  Submissions Queue for: {selectedLegItem?.title || 'Selected Bill'}
                </span>

                {feedbackQueue.length === 0 ? (
                  <div className="p-8 bg-stone-50 rounded-xl border border-stone-200 text-center text-xs text-stone-400">
                    No submissions recorded for this bill.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {feedbackQueue.map((fb) => {
                      const isPending = fb.status === 'SUBMITTED' || fb.status === 'PENDING';
                      const author = fb.user_name || fb.userName || fb.user?.fullName || fb.user?.name || 'Citizen';
                      const text = fb.feedback_text || fb.feedbackText || fb.content || '';

                      return (
                        <div key={fb.id} className="p-4 bg-white rounded-xl border border-stone-200 shadow-sm space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-emerald-800 uppercase text-[10px] bg-emerald-50 px-2 py-0.5 rounded">
                              {fb.stance}
                            </span>
                            <span className="text-[11px] text-stone-400">
                              {new Date(fb.created_at || fb.createdAt || Date.now()).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="font-bold text-stone-900">{fb.title}</div>
                          <p className="text-stone-600 leading-relaxed whitespace-pre-line">{text}</p>

                          <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                            <span className="text-stone-400 text-[11px]">
                              By {author} ({fb.county || 'Kenya'})
                            </span>

                            {isPending && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={actionLoading}
                                  onClick={() => handleModerateFeedback(fb.id, 'PUBLISHED')}
                                  className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-[11px] font-medium"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  disabled={actionLoading}
                                  onClick={() => handleModerateFeedback(fb.id, 'REJECTED')}
                                  className="px-2.5 py-1 border border-red-300 text-red-700 hover:bg-red-50 rounded text-[11px] font-medium"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reject Petition Modal */}
      {rejectModalOpen && selectedPetition && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-stone-200 max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-red-900">Reject Petition</h3>
            <p className="text-xs text-stone-600">
              Provide a clear reason for rejecting <strong>{selectedPetition.title}</strong>. This explanation will be sent to the petition creator.
            </p>
            <textarea
              required
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Inadequate jurisdictional standing or duplicate petition..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-3 py-1.5 border border-stone-300 text-stone-700 rounded text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading || !rejectReason.trim()}
                onClick={() => handleModeratePetition(selectedPetition.id, 'REJECTED', rejectReason)}
                className="px-4 py-1.5 bg-red-700 hover:bg-red-800 text-white rounded text-xs font-semibold disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Register Bill Modal */}
      {createBillModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-stone-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-base font-bold text-stone-900">Register Legislative Bill</h3>
              <button
                type="button"
                onClick={() => setCreateBillModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 text-base"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBill} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Reference Code *</label>
                  <input
                    type="text"
                    required
                    value={billForm.reference_code}
                    onChange={(e) => setBillForm({ ...billForm, reference_code: e.target.value })}
                    placeholder="e.g., BILL-2026-08"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-medium text-stone-700 mb-1">Jurisdiction Level</label>
                  <select
                    value={billForm.level}
                    onChange={(e) => setBillForm({ ...billForm, level: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                  >
                    <option value="NATIONAL">NATIONAL (Parliament)</option>
                    <option value="COUNTY">COUNTY (Assembly)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-stone-700 mb-1">Bill Title *</label>
                <input
                  type="text"
                  required
                  value={billForm.title}
                  onChange={(e) => setBillForm({ ...billForm, title: e.target.value })}
                  placeholder="e.g., Community Health Promoters Remuneration & Equipment Act 2026"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Sponsoring Body *</label>
                  <input
                    type="text"
                    required
                    value={billForm.sponsoring_body}
                    onChange={(e) => setBillForm({ ...billForm, sponsoring_body: e.target.value })}
                    placeholder="e.g., Departmental Committee on Health"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-medium text-stone-700 mb-1">Feedback Deadline *</label>
                  <input
                    type="date"
                    required
                    value={billForm.feedback_deadline}
                    onChange={(e) => setBillForm({ ...billForm, feedback_deadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-stone-700 mb-1">Executive Summary *</label>
                <textarea
                  required
                  rows={2}
                  value={billForm.summary}
                  onChange={(e) => setBillForm({ ...billForm, summary: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block font-medium text-stone-700 mb-1">Full Bill Clauses (Optional)</label>
                <textarea
                  rows={3}
                  value={billForm.body_text}
                  onChange={(e) => setBillForm({ ...billForm, body_text: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setCreateBillModalOpen(false)}
                  className="px-3 py-1.5 border border-stone-300 text-stone-700 rounded text-xs font-medium hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-medium"
                >
                  Register Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
