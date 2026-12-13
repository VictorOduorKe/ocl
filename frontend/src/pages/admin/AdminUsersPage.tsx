import React, { useState, useEffect } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Shield,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Eye,
  Edit2,
  Lock,
  Unlock,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  History,
  AlertTriangle,
  Mail,
  FileCheck
} from 'lucide-react';
import { adminUsersApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { User, UserRole } from '../../types';

interface UserAuditRecord {
  id: number;
  actor_id?: number;
  target_user_id?: number;
  action: string;
  previous_state?: any;
  new_state?: any;
  notes?: string;
  created_at: string;
  actor?: {
    fullName?: string;
    name?: string;
    email?: string;
  };
  targetUser?: {
    fullName?: string;
    name?: string;
    email?: string;
  };
}

interface UserStats {
  totalUsers?: number;
  activeUsers?: number;
  suspendedUsers?: number;
  verifiedUsers?: number;
  roleCounts?: Record<string, number>;
}

const KENYA_COUNTIES = [
  'All Counties',
  'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo Marakwet', 'Embu', 'Garissa',
  'Homa Bay', 'Isiolo', 'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi',
  'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia', 'Lamu',
  'Machakos', 'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori', 'Mombasa',
  'Murang\'a', 'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua',
  'Nyeri', 'Samburu', 'Siaya', 'Taita Taveta', 'Tana River', 'Tharaka Nithi',
  'Trans Nzoia', 'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot'
];

export default function AdminUsersPage() {
  const { user: currentAuthUser } = useAuth();
  const isReadOnly = currentAuthUser?.role === 'Analyst';

  const [activeTab, setActiveTab] = useState<'users' | 'audits'>('users');
  const [stats, setStats] = useState<UserStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [audits, setAudits] = useState<UserAuditRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [identityFilter, setIdentityFilter] = useState<string>('');
  const [liaisonFilter, setLiaisonFilter] = useState<string>('');

  // Modals state
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [detailsModal, setDetailsModal] = useState<boolean>(false);
  const [roleModal, setRoleModal] = useState<boolean>(false);
  const [suspendModal, setSuspendModal] = useState<boolean>(false);
  const [reactivateModal, setReactivateModal] = useState<boolean>(false);
  const [liaisonModal, setLiaisonModal] = useState<boolean>(false);
  const [identityModal, setIdentityModal] = useState<boolean>(false);
  const [inviteModal, setInviteModal] = useState<boolean>(false);

  // Form states
  const [roleForm, setRoleForm] = useState<{ role: UserRole; reason: string }>({ role: 'Moderator', reason: '' });
  const [suspendReason, setSuspendReason] = useState<string>('');
  const [reactivateReason, setReactivateReason] = useState<string>('');
  const [liaisonForm, setLiaisonForm] = useState({
    is_county_liaison: true,
    liaison_county: 'Nairobi',
    liaison_sub_county: '',
    reason: ''
  });
  const [identityForm, setIdentityForm] = useState({
    identity_status: 'verified',
    reason: ''
  });
  const [inviteForm, setInviteForm] = useState({
    email: '',
    fullName: '',
    role: 'Moderator' as UserRole,
    isCountyLiaison: false,
    liaisonCounty: 'Nairobi'
  });
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminUsersApi.getUserStats().catch(() => ({ data: null })),
        adminUsersApi.getUsers({
          page: pagination.page,
          limit: pagination.limit,
          search: search || undefined,
          role: roleFilter || undefined,
          status: statusFilter || undefined,
          identity_status: identityFilter || undefined,
          is_county_liaison: liaisonFilter !== '' ? liaisonFilter === 'true' : undefined
        })
      ]);

      if (statsRes?.data) setStats(statsRes.data);
      const userList = Array.isArray(usersRes.data) ? usersRes.data : (usersRes.data?.data || []);
      setUsers(userList);
      if (usersRes.pagination) {
        setPagination({
          page: usersRes.pagination.page || 1,
          limit: usersRes.pagination.limit || 20,
          total: usersRes.pagination.total || 0,
          totalPages: usersRes.pagination.totalPages || 1
        });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load user management data');
    } finally {
      setLoading(false);
    }
  };

  const fetchAudits = async () => {
    try {
      const res = await adminUsersApi.getGlobalAudits({ limit: 50 });
      const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      setAudits(data);
    } catch (err) {
      console.error('Failed to load audits:', err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [pagination.page, roleFilter, statusFilter, identityFilter, liaisonFilter]);

  useEffect(() => {
    if (activeTab === 'audits') {
      fetchAudits();
    }
  }, [activeTab]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination((prev) => ({ ...prev, page: 1 }));
    fetchUsers();
  };

  const notifySuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  // Open Details Modal
  const handleOpenDetails = async (u: User) => {
    try {
      const res = await adminUsersApi.getUserDetails(u.id);
      setSelectedUser(res.data || u);
      setDetailsModal(true);
    } catch {
      setSelectedUser(u);
      setDetailsModal(true);
    }
  };

  // Open Role Modal
  const handleOpenRoleModal = (u: User) => {
    setSelectedUser(u);
    setRoleForm({ role: u.role, reason: '' });
    setModalError(null);
    setRoleModal(true);
  };

  const handleSubmitRoleChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    setModalError(null);
    try {
      await adminUsersApi.updateUserRole(selectedUser.id, roleForm);
      notifySuccess(`Successfully changed role for ${selectedUser.fullName} to ${roleForm.role}`);
      setRoleModal(false);
      fetchUsers();
    } catch (err: any) {
      setModalError(err.message || 'Failed to update role');
    } finally {
      setSubmitting(false);
    }
  };

  // Open Suspend Modal
  const handleOpenSuspendModal = (u: User) => {
    setSelectedUser(u);
    setSuspendReason('');
    setModalError(null);
    setSuspendModal(true);
  };

  const handleSubmitSuspend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    setModalError(null);
    try {
      await adminUsersApi.suspendUser(selectedUser.id, { reason: suspendReason });
      notifySuccess(`Account for ${selectedUser.fullName} suspended and session revoked`);
      setSuspendModal(false);
      fetchUsers();
    } catch (err: any) {
      setModalError(err.message || 'Failed to suspend account');
    } finally {
      setSubmitting(false);
    }
  };

  // Open Reactivate Modal
  const handleOpenReactivateModal = (u: User) => {
    setSelectedUser(u);
    setReactivateReason('Administrative account reactivation');
    setModalError(null);
    setReactivateModal(true);
  };

  const handleSubmitReactivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    setModalError(null);
    try {
      await adminUsersApi.reactivateUser(selectedUser.id, { reason: reactivateReason });
      notifySuccess(`Account for ${selectedUser.fullName} reactivated successfully`);
      setReactivateModal(false);
      fetchUsers();
    } catch (err: any) {
      setModalError(err.message || 'Failed to reactivate account');
    } finally {
      setSubmitting(false);
    }
  };

  // Open Liaison Modal
  const handleOpenLiaisonModal = (u: User) => {
    setSelectedUser(u);
    setLiaisonForm({
      is_county_liaison: !u.isCountyLiaison,
      liaison_county: u.assignedCounty || u.county || 'Nairobi',
      liaison_sub_county: '',
      reason: ''
    });
    setModalError(null);
    setLiaisonModal(true);
  };

  const handleSubmitLiaison = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    setModalError(null);
    try {
      await adminUsersApi.updateLiaison(selectedUser.id, liaisonForm);
      notifySuccess(`County liaison settings updated for ${selectedUser.fullName}`);
      setLiaisonModal(false);
      fetchUsers();
    } catch (err: any) {
      setModalError(err.message || 'Failed to update liaison');
    } finally {
      setSubmitting(false);
    }
  };

  // Open Identity Modal
  const handleOpenIdentityModal = (u: User) => {
    setSelectedUser(u);
    setIdentityForm({
      identity_status: u.identityStatus === 'verified' ? 'unverified' : 'verified',
      reason: ''
    });
    setModalError(null);
    setIdentityModal(true);
  };

  const handleSubmitIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    setModalError(null);
    try {
      await adminUsersApi.updateIdentity(selectedUser.id, identityForm);
      notifySuccess(`Identity verification updated for ${selectedUser.fullName}`);
      setIdentityModal(false);
      fetchUsers();
    } catch (err: any) {
      setModalError(err.message || 'Failed to update identity verification');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Invite
  const handleSubmitInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);
    try {
      await adminUsersApi.inviteStaff(inviteForm);
      notifySuccess(`Invitation issued to ${inviteForm.email} as ${inviteForm.role}`);
      setInviteModal(false);
      setInviteForm({
        email: '',
        fullName: '',
        role: 'Moderator',
        isCountyLiaison: false,
        liaisonCounty: 'Nairobi'
      });
      fetchUsers();
    } catch (err: any) {
      setModalError(err.message || 'Failed to issue staff invitation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 mb-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>Platform Governance & Access Control</span>
          </div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
            User Lifecycle & Identity Administration
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Audit staff credentials, assign county liaison mandates, verify citizen identities, and enforce RBAC policies.
          </p>
        </div>

        {!isReadOnly && (
          <button
            onClick={() => setInviteModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs sm:text-sm font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Invite Staff Member</span>
          </button>
        )}
      </div>

      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Stats Strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs font-medium text-stone-500">Total Registered Users</span>
            <div className="text-2xl font-bold text-stone-900 mt-1">{stats.totalUsers ?? users.length}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs font-medium text-stone-500">Active Accounts</span>
            <div className="text-2xl font-bold text-emerald-700 mt-1">{stats.activeUsers ?? users.filter(u => u.status === 'active').length}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs font-medium text-stone-500">Suspended Accounts</span>
            <div className="text-2xl font-bold text-red-700 mt-1">{stats.suspendedUsers ?? users.filter(u => u.status === 'suspended').length}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs font-medium text-stone-500">Verified Citizen Identities</span>
            <div className="text-2xl font-bold text-blue-900 mt-1">{stats.verifiedUsers ?? users.filter(u => u.identityStatus === 'verified').length}</div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="border-b border-stone-200 px-6 pt-3 flex items-center gap-6 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`pb-3 font-semibold transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'users'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>User Directory ({pagination.total || users.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('audits')}
            className={`pb-3 font-semibold transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'audits'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>User Management Audit Trail</span>
          </button>
        </div>

        {activeTab === 'users' && (
          <div className="p-6 space-y-4">
            {/* Filter Bar */}
            <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by full name, email, or county..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-2.5 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                >
                  <option value="">All Roles</option>
                  <option value="Admin">Admin</option>
                  <option value="Moderator">Moderator</option>
                  <option value="Analyst">Analyst</option>
                  <option value="Citizen">Citizen</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                >
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>

                <button
                  type="submit"
                  className="px-3 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-semibold"
                >
                  Filter
                </button>
              </div>
            </form>

            {/* Users Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500 bg-stone-50/50">
                    <th className="py-2.5 px-3 font-semibold">User</th>
                    <th className="py-2.5 px-3 font-semibold">Role & Mandate</th>
                    <th className="py-2.5 px-3 font-semibold">County</th>
                    <th className="py-2.5 px-3 font-semibold">Identity Status</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-stone-400">
                        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                        Loading user records...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-stone-400">
                        No users found matching current filters.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => {
                      const isSuspended = u.status === 'suspended';
                      const isVerified = u.identityStatus === 'verified';
                      const isLiaison = Boolean(u.isCountyLiaison);

                      return (
                        <tr key={u.id} className="hover:bg-stone-50/50 transition-colors">
                          <td className="py-3 px-3">
                            <div className="font-bold text-stone-900">{u.fullName}</div>
                            <div className="text-[11px] text-stone-500 font-mono">{u.email}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  u.role === 'Admin'
                                    ? 'bg-purple-100 text-purple-800'
                                    : u.role === 'Moderator'
                                    ? 'bg-blue-100 text-blue-800'
                                    : u.role === 'Analyst'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-stone-100 text-stone-700'
                                }`}
                              >
                                {u.role}
                              </span>
                              {isLiaison && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  Liaison
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-stone-600">
                            {u.assignedCounty || u.county || 'Kenya'}
                          </td>
                          <td className="py-3 px-3">
                            {isVerified ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                                <CheckCircle2 className="w-3 h-3" /> Verified ID
                              </span>
                            ) : (
                              <span className="text-[11px] text-stone-400 bg-stone-100 px-2 py-0.5 rounded">
                                Unverified
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            {isSuspended ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-red-100 text-red-800">
                                <Lock className="w-3 h-3" /> Suspended
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenDetails(u)}
                                className="p-1 rounded text-stone-400 hover:text-stone-800 hover:bg-stone-100"
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {!isReadOnly && (
                                <>
                                  <button
                                    onClick={() => handleOpenRoleModal(u)}
                                    className="p-1 rounded text-stone-400 hover:text-stone-800 hover:bg-stone-100"
                                    title="Change Role"
                                  >
                                    <Shield className="w-4 h-4" />
                                  </button>

                                  <button
                                    onClick={() => handleOpenLiaisonModal(u)}
                                    className="p-1 rounded text-stone-400 hover:text-emerald-700 hover:bg-emerald-50"
                                    title="County Liaison Assignment"
                                  >
                                    <MapPin className="w-4 h-4" />
                                  </button>

                                  <button
                                    onClick={() => handleOpenIdentityModal(u)}
                                    className="p-1 rounded text-stone-400 hover:text-blue-700 hover:bg-blue-50"
                                    title="Toggle Identity Verification"
                                  >
                                    <FileCheck className="w-4 h-4" />
                                  </button>

                                  {isSuspended ? (
                                    <button
                                      onClick={() => handleOpenReactivateModal(u)}
                                      className="p-1 rounded text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50"
                                      title="Reactivate Account"
                                    >
                                      <Unlock className="w-4 h-4" />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => handleOpenSuspendModal(u)}
                                      className="p-1 rounded text-stone-400 hover:text-red-700 hover:bg-red-50"
                                      title="Suspend Account"
                                    >
                                      <Lock className="w-4 h-4" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Audits */}
        {activeTab === 'audits' && (
          <div className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-stone-900">User Management Security Ledger</h3>
            <div className="divide-y divide-stone-100 text-xs">
              {audits.length === 0 ? (
                <div className="py-8 text-center text-stone-400">No user management audit events recorded yet.</div>
              ) : (
                audits.map((a) => (
                  <div key={a.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-stone-900">{a.action}</div>
                      <div className="text-stone-500">
                        Target: {a.targetUser?.fullName || a.targetUser?.email || `User #${a.target_user_id}`} • By {a.actor?.fullName || a.actor?.email || 'System'}
                      </div>
                      {a.notes && <div className="text-[11px] text-stone-400 italic">"{a.notes}"</div>}
                    </div>
                    <span className="text-stone-400 font-mono text-[11px]">
                      {new Date(a.created_at).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Role Modal */}
      {roleModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-stone-900">Change Role for {selectedUser.fullName}</h3>
            {modalError && <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded">{modalError}</div>}
            <form onSubmit={handleSubmitRoleChange} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">New Role</label>
                <select
                  value={roleForm.role}
                  onChange={(e) => setRoleForm({ ...roleForm, role: e.target.value as UserRole })}
                  className="w-full p-2 border border-stone-300 rounded-lg bg-white"
                >
                  <option value="Admin">Admin</option>
                  <option value="Moderator">Moderator</option>
                  <option value="Analyst">Analyst</option>
                  <option value="Citizen">Citizen</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Audit Justification *</label>
                <input
                  type="text"
                  required
                  value={roleForm.reason}
                  onChange={(e) => setRoleForm({ ...roleForm, reason: e.target.value })}
                  placeholder="e.g., Promotion to regional moderation team..."
                  className="w-full p-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setRoleModal(false)} className="px-3 py-1.5 border rounded">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-1.5 bg-emerald-700 text-white rounded font-semibold">
                  Update Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Suspend Modal */}
      {suspendModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-red-900">Suspend Account: {selectedUser.fullName}</h3>
            <p className="text-xs text-stone-600">
              Suspending this account will immediately revoke all active JWT tokens and sessions.
            </p>
            {modalError && <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded">{modalError}</div>}
            <form onSubmit={handleSubmitSuspend} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Suspension Reason *</label>
                <textarea
                  required
                  rows={3}
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  placeholder="e.g., Breach of code of conduct / malicious activity..."
                  className="w-full p-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setSuspendModal(false)} className="px-3 py-1.5 border rounded">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-1.5 bg-red-700 text-white rounded font-semibold">
                  Confirm Suspension
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reactivate Modal */}
      {reactivateModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-emerald-900">Reactivate Account: {selectedUser.fullName}</h3>
            {modalError && <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded">{modalError}</div>}
            <form onSubmit={handleSubmitReactivate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Reactivation Notes</label>
                <input
                  type="text"
                  value={reactivateReason}
                  onChange={(e) => setReactivateReason(e.target.value)}
                  className="w-full p-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setReactivateModal(false)} className="px-3 py-1.5 border rounded">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-1.5 bg-emerald-700 text-white rounded font-semibold">
                  Confirm Reactivation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Liaison Modal */}
      {liaisonModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-stone-900">County Liaison Mandate: {selectedUser.fullName}</h3>
            {modalError && <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded">{modalError}</div>}
            <form onSubmit={handleSubmitLiaison} className="space-y-3 text-xs">
              <div>
                <label className="flex items-center gap-2 font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={liaisonForm.is_county_liaison}
                    onChange={(e) => setLiaisonForm({ ...liaisonForm, is_county_liaison: e.target.checked })}
                    className="rounded text-emerald-600"
                  />
                  <span>Designated County Liaison</span>
                </label>
              </div>

              {liaisonForm.is_county_liaison && (
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Assigned County Jurisdiction</label>
                  <select
                    value={liaisonForm.liaison_county}
                    onChange={(e) => setLiaisonForm({ ...liaisonForm, liaison_county: e.target.value })}
                    className="w-full p-2 border border-stone-300 rounded-lg bg-white"
                  >
                    {KENYA_COUNTIES.filter(c => c !== 'All Counties').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setLiaisonModal(false)} className="px-3 py-1.5 border rounded">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-1.5 bg-emerald-700 text-white rounded font-semibold">
                  Save Liaison Mandate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Identity Verification Modal */}
      {identityModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-stone-900">Verify Identity: {selectedUser.fullName}</h3>
            {modalError && <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded">{modalError}</div>}
            <form onSubmit={handleSubmitIdentity} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Verification Status</label>
                <select
                  value={identityForm.identity_status}
                  onChange={(e) => setIdentityForm({ ...identityForm, identity_status: e.target.value })}
                  className="w-full p-2 border border-stone-300 rounded-lg bg-white"
                >
                  <option value="verified">Verified (Official Quorum Eligible)</option>
                  <option value="unverified">Unverified (Community Tier)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Reason / Notes</label>
                <input
                  type="text"
                  value={identityForm.reason}
                  onChange={(e) => setIdentityForm({ ...identityForm, reason: e.target.value })}
                  placeholder="e.g., Physical identity card presented at county desk..."
                  className="w-full p-2 border border-stone-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIdentityModal(false)} className="px-3 py-1.5 border rounded">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-1.5 bg-emerald-700 text-white rounded font-semibold">
                  Update Verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {inviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-stone-900">Invite Staff Member</h3>
              <button onClick={() => setInviteModal(false)} className="text-stone-400 hover:text-stone-600">✕</button>
            </div>
            {modalError && <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded">{modalError}</div>}
            <form onSubmit={handleSubmitInvite} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={inviteForm.fullName}
                  onChange={(e) => setInviteForm({ ...inviteForm, fullName: e.target.value })}
                  className="w-full p-2 border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  className="w-full p-2 border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Assigned Role</label>
                <select
                  value={inviteForm.role}
                  onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value as UserRole })}
                  className="w-full p-2 border border-stone-300 rounded-lg bg-white"
                >
                  <option value="Moderator">Moderator</option>
                  <option value="Analyst">Analyst</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={inviteForm.isCountyLiaison}
                    onChange={(e) => setInviteForm({ ...inviteForm, isCountyLiaison: e.target.checked })}
                    className="rounded text-emerald-600"
                  />
                  <span>Designate as County Liaison</span>
                </label>
              </div>

              {inviteForm.isCountyLiaison && (
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">County Jurisdiction</label>
                  <select
                    value={inviteForm.liaisonCounty}
                    onChange={(e) => setInviteForm({ ...inviteForm, liaisonCounty: e.target.value })}
                    className="w-full p-2 border border-stone-300 rounded-lg bg-white"
                  >
                    {KENYA_COUNTIES.filter(c => c !== 'All Counties').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={() => setInviteModal(false)} className="px-3 py-1.5 border rounded">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-1.5 bg-emerald-700 text-white rounded font-semibold">
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
