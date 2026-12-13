import React, { useEffect, useState } from 'react';
import { adminContactApi } from '../../services/api';
import { ContactEnquiry } from '../../types';
import {
  Mail,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Eye,
  Trash2,
  Clock,
  User,
  Building,
  MapPin,
  X,
  Save,
  MessageSquare,
  Phone
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-800 border-blue-300',
  READ: 'bg-slate-100 text-slate-800 border-slate-300',
  IN_PROGRESS: 'bg-amber-100 text-amber-800 border-amber-300',
  RESPONDED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  CLOSED: 'bg-purple-100 text-purple-800 border-purple-300'
};

export default function AdminContactEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Detail Modal State
  const [selectedEnquiry, setSelectedEnquiry] = useState<ContactEnquiry | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    loadEnquiries();
  }, [statusFilter, categoryFilter]);

  const loadEnquiries = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;

      const res = await adminContactApi.getEnquiries(params);
      // Handles both paginated { data: [] } and raw array []
      const items = res?.data?.data || res?.data || res || [];
      setEnquiries(Array.isArray(items) ? items : []);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to load contact enquiries.'
      });
    } finally {
      setLoading(false);
    }
  };

  const openDetailModal = (enquiry: ContactEnquiry) => {
    setSelectedEnquiry(enquiry);
    setNewStatus(enquiry.status);
    setInternalNotes(enquiry.internal_notes || '');
    setModalOpen(true);
  };

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;

    setUpdatingStatus(true);
    setFeedback(null);
    try {
      const res = await adminContactApi.updateEnquiryStatus(selectedEnquiry.id, {
        status: newStatus,
        internal_notes: internalNotes
      });

      const updated = res.data;
      setSelectedEnquiry(updated);
      setEnquiries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      setFeedback({ type: 'success', message: 'Enquiry status and notes updated.' });
      setModalOpen(false);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || err.data?.message || 'Failed to update enquiry.'
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this enquiry record?')) {
      return;
    }

    try {
      await adminContactApi.deleteEnquiry(id);
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      if (selectedEnquiry?.id === id) setModalOpen(false);
      setFeedback({ type: 'success', message: 'Enquiry deleted.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to delete enquiry.' });
    }
  };

  const filteredEnquiries = enquiries.filter((e) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      e.reference_number.toLowerCase().includes(term) ||
      e.full_name.toLowerCase().includes(term) ||
      e.email.toLowerCase().includes(term) ||
      e.subject.toLowerCase().includes(term) ||
      (e.county && e.county.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-100 text-gold-900 border border-gold-300 text-xs font-bold mb-2">
            <Mail className="w-3.5 h-3.5 text-gold-700" />
            Citizen & Stakeholder Enquiries
          </div>
          <h1 className="text-2xl font-extrabold text-navy-950">
            Public Enquiries & Communications
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track, review, triage, and respond to incoming citizen contact submissions and partnership proposals.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadEnquiries}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by reference, citizen name, email, or subject..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white text-slate-700 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="NEW">New</option>
            <option value="READ">Read</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESPONDED">Responded</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white text-slate-700 focus:outline-none"
          >
            <option value="">All Categories</option>
            <option value="GENERAL">General</option>
            <option value="PARTNERSHIP">Partnership</option>
            <option value="MEDIA">Media</option>
            <option value="TECHNICAL">Technical</option>
            <option value="WHISTLEBLOWING">Whistleblowing</option>
            <option value="FEEDBACK">Feedback</option>
          </select>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent animate-spin rounded-full mx-auto" />
            <p className="text-sm text-slate-500">Loading incoming enquiries...</p>
          </div>
        ) : filteredEnquiries.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Mail className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-base font-bold text-slate-700">No enquiries found.</p>
            <p className="text-xs text-slate-500">
              When citizens submit contact forms, their submissions will be queued here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Reference</th>
                  <th className="py-3.5 px-4">Citizen / Submitter</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Subject</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4">Date Received</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEnquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-navy-950">
                      {enq.reference_number}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900">{enq.full_name}</span>
                        <span className="text-[11px] text-slate-500">{enq.email}</span>
                        {enq.county && (
                          <span className="text-[10px] text-gold-600 font-medium">
                            {enq.county} County
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]">
                        {enq.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800 max-w-xs truncate">
                      {enq.subject}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          STATUS_COLORS[enq.status] || 'bg-slate-100 text-slate-800 border-slate-200'
                        }`}
                      >
                        {enq.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(enq.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openDetailModal(enq)}
                          className="px-2.5 py-1 rounded-lg bg-navy-50 text-navy-900 hover:bg-navy-100 font-bold transition-colors flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5 text-navy-700" />
                          <span>View</span>
                        </button>
                        <button
                          onClick={() => handleDelete(enq.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete enquiry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail & Status Modal */}
      {modalOpen && selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-fadeIn">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 sticky top-0 z-10">
              <div>
                <span className="text-[10px] font-mono font-bold text-gold-600 uppercase">
                  {selectedEnquiry.reference_number}
                </span>
                <h3 className="text-base font-extrabold text-navy-950">
                  {selectedEnquiry.subject}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Submitter Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block font-semibold">Submitter Name</span>
                  <span className="font-bold text-navy-950">{selectedEnquiry.full_name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block font-semibold">Official Email</span>
                  <a
                    href={`mailto:${selectedEnquiry.email}`}
                    className="text-gold-600 hover:underline font-medium"
                  >
                    {selectedEnquiry.email}
                  </a>
                </div>
                <div>
                  <span className="text-slate-500 block font-semibold">Telephone</span>
                  <span>{selectedEnquiry.telephone_number || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block font-semibold">Organisation</span>
                  <span>{selectedEnquiry.organisation_name || 'Individual Citizen'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block font-semibold">County</span>
                  <span>{selectedEnquiry.county || 'National'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block font-semibold">Received On</span>
                  <span>{new Date(selectedEnquiry.created_at).toLocaleString()}</span>
                </div>
              </div>

              {/* Message Body */}
              <div className="space-y-2">
                <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Enquiry Message Text
                </span>
                <div className="p-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed shadow-2xs">
                  {selectedEnquiry.message}
                </div>
              </div>

              {/* Status Update Form */}
              <form onSubmit={handleStatusUpdate} className="space-y-4 border-t border-slate-100 pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Triage Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-navy-900/20 bg-white"
                    >
                      <option value="NEW">NEW</option>
                      <option value="READ">READ</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESPONDED">RESPONDED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Category
                    </label>
                    <span className="inline-block px-3 py-2 rounded-lg bg-slate-100 text-slate-800 text-xs font-mono">
                      {selectedEnquiry.category}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Internal Response Notes & Actions Taken
                  </label>
                  <textarea
                    rows={3}
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    placeholder="Log internal resolution steps, responder name, reply date, or referral..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedEnquiry.id)}
                    className="text-xs text-red-600 hover:text-red-700 font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Record</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={updatingStatus}
                      className="px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-950 text-white text-xs font-bold flex items-center gap-1.5 border-b-2 border-gold-500 shadow-xs disabled:opacity-50"
                    >
                      {updatingStatus ? (
                        <span className="animate-spin">↻</span>
                      ) : (
                        <Save className="w-3.5 h-3.5 text-gold-400" />
                      )}
                      <span>Update Status</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

