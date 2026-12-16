import React, { FormEvent, useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, Clock, Edit2, Eye, Plus, RotateCcw, Save, X } from 'lucide-react';
import { adminMilestoneApi } from '../../services/api';
import { Milestone, MilestoneStatus } from '../../types';

type MilestoneDetail = Milestone & {
  approvals?: Array<{
    decision: string;
    notes?: string | null;
    created_at: string;
    approver?: { full_name?: string };
  }>;
  change_audits?: Array<{
    field_changed: string;
    old_value?: string | null;
    new_value?: string | null;
    created_at: string;
    actor?: { full_name?: string };
  }>;
};

interface MilestoneForm {
  milestone_code: string;
  title: string;
  description: string;
  status: MilestoneStatus;
  order_index: string;
  verification_criteria: string;
}

const STATUSES: MilestoneStatus[] = [
  'NOT_STARTED',
  'IN_PROGRESS',
  'NEEDS_VERIFICATION',
  'COMPLETED',
  'REGRESSION_REPORTED',
];

function emptyForm(orderIndex: number): MilestoneForm {
  return {
    milestone_code: '',
    title: '',
    description: '',
    status: 'NOT_STARTED',
    order_index: String(orderIndex),
    verification_criteria: '',
  };
}

function errorMessage(error: any, fallback: string): string {
  return error?.message || fallback;
}

function statusStyle(status: MilestoneStatus): string {
  if (status === 'COMPLETED') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  if (status === 'REGRESSION_REPORTED') return 'bg-rose-50 text-rose-800 border-rose-200';
  if (status === 'NEEDS_VERIFICATION') return 'bg-amber-50 text-amber-800 border-amber-200';
  if (status === 'IN_PROGRESS') return 'bg-blue-50 text-blue-800 border-blue-200';
  return 'bg-stone-100 text-stone-700 border-stone-200';
}

export default function AdminRoadmapPage() {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [details, setDetails] = useState<Record<number, MilestoneDetail>>({});
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loadingDetailsId, setLoadingDetailsId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workingId, setWorkingId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<MilestoneForm>(emptyForm(0));
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadMilestones = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminMilestoneApi.getRoadmap();
      if (!response?.success || !Array.isArray(response.data)) {
        throw new Error(response?.message || 'The roadmap response was invalid.');
      }
      setMilestones(response.data);
    } catch (loadError: any) {
      setError(errorMessage(loadError, 'Failed to load roadmap milestones.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMilestones();
  }, [loadMilestones]);

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm(milestones.length ? Math.max(...milestones.map((item) => item.order_index)) + 1 : 0));
    setFormOpen(true);
    setError(null);
    setNotice(null);
  }

  function openEditForm(milestone: Milestone) {
    setEditingId(milestone.id);
    setForm({
      milestone_code: milestone.milestone_code,
      title: milestone.title,
      description: milestone.description,
      status: milestone.status,
      order_index: String(milestone.order_index),
      verification_criteria: (milestone.verification_criteria || []).join('\n'),
    });
    setFormOpen(true);
    setError(null);
    setNotice(null);
  }

  async function saveMilestone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const payload = {
      milestone_code: form.milestone_code.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      order_index: Number(form.order_index),
      verification_criteria: form.verification_criteria
        .split(/\r?\n/)
        .map((criterion) => criterion.trim())
        .filter(Boolean),
    };

    try {
      const response = editingId
        ? await adminMilestoneApi.updateMilestoneDefinition(editingId, payload)
        : await adminMilestoneApi.createMilestone(payload);

      if (!response?.success) {
        throw new Error(response?.message || 'The milestone could not be saved.');
      }

      setFormOpen(false);
      setNotice(editingId ? 'Milestone updated.' : 'Milestone created.');
      await loadMilestones();
    } catch (saveError: any) {
      setError(errorMessage(saveError, 'Failed to save the milestone.'));
    } finally {
      setSaving(false);
    }
  }

  async function runAction(id: number, action: 'approve' | 'reject' | 'regression') {
    setWorkingId(id);
    setError(null);
    setNotice(null);

    try {
      const actions = {
        approve: () => adminMilestoneApi.approveMilestone(id),
        reject: () => adminMilestoneApi.rejectMilestone(id, {}),
        regression: () => adminMilestoneApi.reportRegression(id, {}),
      };
      const response = await actions[action]();
      if (!response?.success) {
        throw new Error(response?.message || 'The milestone action failed.');
      }
      setNotice(response.message || 'Milestone status updated.');
      await loadMilestones();
      if (expandedId === id) {
        const detailResponse = await adminMilestoneApi.getMilestoneDetails(id);
        if (detailResponse?.success && detailResponse.data) {
          setDetails((current) => ({ ...current, [id]: detailResponse.data }));
        }
      }
    } catch (actionError: any) {
      setError(errorMessage(actionError, 'Failed to update milestone status.'));
    } finally {
      setWorkingId(null);
    }
  }

  async function toggleDetails(id: number) {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }

    setExpandedId(id);
    setLoadingDetailsId(id);
    setError(null);
    try {
      const response = await adminMilestoneApi.getMilestoneDetails(id);
      if (!response?.success || !response.data) {
        throw new Error(response?.message || 'Milestone details could not be loaded.');
      }
      setDetails((current) => ({ ...current, [id]: response.data }));
    } catch (detailError: any) {
      setError(errorMessage(detailError, 'Failed to load milestone details.'));
    } finally {
      setLoadingDetailsId(null);
    }
  }

  return (
    <div className="max-w-screen-2xl mx-auto space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 font-serif">Roadmap &amp; Milestones</h1>
          <p className="text-sm text-stone-500 mt-1">Administrator management of delivery milestones and verification.</p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-semibold hover:bg-navy-950"
        >
          <Plus className="w-4 h-4" />
          Add milestone
        </button>
      </header>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div role="status" className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {formOpen && (
        <form onSubmit={saveMilestone} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-navy-900">{editingId ? 'Edit milestone' : 'Create milestone'}</h2>
            <button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="p-1 text-stone-500 hover:text-stone-900">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1 text-xs font-semibold text-stone-700">
              Milestone code
              <input
                required
                maxLength={32}
                value={form.milestone_code}
                onChange={(event) => setForm((current) => ({ ...current, milestone_code: event.target.value }))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-stone-700">
              Display order
              <input
                required
                min={0}
                type="number"
                value={form.order_index}
                onChange={(event) => setForm((current) => ({ ...current, order_index: event.target.value }))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-stone-700 md:col-span-2">
              Title
              <input
                required
                maxLength={255}
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-stone-700 md:col-span-2">
              Description
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-stone-700">
              Status
              <select
                value={form.status}
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as MilestoneStatus }))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal"
              >
                {STATUSES.map((status) => <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs font-semibold text-stone-700 md:col-span-2">
              Verification criteria
              <textarea
                rows={3}
                value={form.verification_criteria}
                onChange={(event) => setForm((current) => ({ ...current, verification_criteria: event.target.value }))}
                placeholder="One criterion per line"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-2 rounded-lg border border-stone-300 text-sm font-semibold text-stone-700">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold disabled:opacity-60">
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save milestone'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-stone-500">Loading milestones…</div>
      ) : milestones.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <p className="font-semibold text-stone-800">No milestones have been created.</p>
          <p className="text-sm text-stone-500 mt-1">Create the first milestone to begin the delivery plan.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {milestones.map((milestone) => {
            const detail = details[milestone.id];
            return (
              <article key={milestone.id} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-navy-900 bg-stone-100 px-2 py-1 rounded">
                        {milestone.milestone_code}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded border ${statusStyle(milestone.status)}`}>
                        {milestone.status.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-stone-500">Order {milestone.order_index}</span>
                    </div>
                    <h2 className="text-base font-bold text-navy-950 mt-2">{milestone.title}</h2>
                    <p className="text-sm text-stone-600 mt-1 whitespace-pre-line">{milestone.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button type="button" onClick={() => openEditForm(milestone)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50">
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button type="button" onClick={() => void toggleDetails(milestone.id)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50">
                      <Eye className="w-3.5 h-3.5" />
                      {expandedId === milestone.id ? 'Hide details' : 'Details'}
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expandedId === milestone.id ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-stone-100">
                  <button type="button" disabled={workingId === milestone.id} onClick={() => void runAction(milestone.id, 'approve')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 disabled:opacity-50">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button type="button" disabled={workingId === milestone.id} onClick={() => void runAction(milestone.id, 'reject')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 text-xs font-semibold hover:bg-amber-100 disabled:opacity-50">
                    <RotateCcw className="w-3.5 h-3.5" /> Reject verification
                  </button>
                  <button type="button" disabled={workingId === milestone.id} onClick={() => void runAction(milestone.id, 'regression')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-800 text-xs font-semibold hover:bg-rose-100 disabled:opacity-50">
                    <AlertCircle className="w-3.5 h-3.5" /> Report regression
                  </button>
                </div>

                {expandedId === milestone.id && (
                  <div className="mt-4 pt-4 border-t border-stone-100 space-y-4">
                    {loadingDetailsId === milestone.id ? (
                      <p className="text-xs text-stone-500">Loading audit details…</p>
                    ) : detail ? (
                      <>
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wide text-stone-600">Verification criteria</h3>
                          {detail.verification_criteria?.length ? (
                            <ul className="mt-2 list-disc pl-5 text-sm text-stone-700 space-y-1">
                              {detail.verification_criteria.map((criterion, index) => <li key={`${milestone.id}-criterion-${index}`}>{criterion}</li>)}
                            </ul>
                          ) : <p className="text-sm text-stone-500 mt-1">No verification criteria recorded.</p>}
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wide text-stone-600">Approval history</h3>
                            {detail.approvals?.length ? detail.approvals.map((approval, index) => (
                              <p key={`${milestone.id}-approval-${index}`} className="text-xs text-stone-600 mt-2">
                                <span className="font-semibold">{approval.decision}</span>
                                {approval.approver?.full_name ? ` by ${approval.approver.full_name}` : ''}
                                {approval.notes ? ` — ${approval.notes}` : ''}
                                <span className="block text-stone-400">{new Date(approval.created_at).toLocaleString()}</span>
                              </p>
                            )) : <p className="text-sm text-stone-500 mt-1">No approval actions recorded.</p>}
                          </div>
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wide text-stone-600">Change history</h3>
                            {detail.change_audits?.length ? detail.change_audits.map((change, index) => (
                              <p key={`${milestone.id}-change-${index}`} className="text-xs text-stone-600 mt-2">
                                <span className="font-semibold">{change.field_changed}</span>
                                {change.actor?.full_name ? ` by ${change.actor.full_name}` : ''}
                                <span className="block text-stone-400">
                                  {change.old_value || '—'} → {change.new_value || '—'} · {new Date(change.created_at).toLocaleString()}
                                </span>
                              </p>
                            )) : <p className="text-sm text-stone-500 mt-1">No field changes recorded.</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-stone-400">
                          <Clock className="w-3 h-3" />
                          Updated {new Date(detail.updated_at).toLocaleString()}
                        </div>
                      </>
                    ) : null}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
