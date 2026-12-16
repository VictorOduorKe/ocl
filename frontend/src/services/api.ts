import axios from 'axios';

// Centralized API Base URL resolution supporting VITE_API_BASE_URL, VITE_API_URL, and fallback
const resolveApiBaseUrl = (): string => {
  const raw = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:8000/api') as string;
  const trimmed = raw.trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

const API_BASE_URL = resolveApiBaseUrl();

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  }
});

// Request interceptor: Attach CSRF and Bearer token if stored
apiClient.interceptors.request.use(
  (config) => {
    if (typeof document !== 'undefined') {
      const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
      if (match && !config.headers['X-XSRF-TOKEN']) {
        config.headers['X-XSRF-TOKEN'] = decodeURIComponent(match[1]);
      }
    }
    const token = localStorage.getItem('civicwatch_token');
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.';
    const formattedError = {
      message,
      status: error.response?.status || 500,
      data: error.response?.data || null,
      errors: error.response?.data?.errors || null
    };
    return Promise.reject(formattedError);
  }
);

export const authApi = {
  async register(userData: any) {
    const response = await apiClient.post('/auth/register', userData);
    if (response.data?.token) {
      localStorage.setItem('civicwatch_token', response.data.token);
    }
    return response.data;
  },

  async login(credentials: any) {
    const response = await apiClient.post('/auth/login', credentials);
    if (response.data?.token) {
      localStorage.setItem('civicwatch_token', response.data.token);
    }
    return response.data;
  },

  async logout() {
    try {
      const response = await apiClient.post('/auth/logout');
      return response.data;
    } finally {
      localStorage.removeItem('civicwatch_token');
    }
  },

  async getMe() {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  async getCsrfToken() {
    const response = await apiClient.get('/auth/csrf-token');
    return response.data;
  }
};

export const reportApi = {
  async getCategories() {
    const response = await apiClient.get('/reports/categories');
    return response.data;
  },

  async createReport(formData: FormData) {
    const response = await apiClient.post('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  async getMyStats() {
    const response = await apiClient.get('/reports/stats/me');
    return response.data;
  },

  async getMyReports(params: any = {}) {
    const response = await apiClient.get('/reports/my', { params });
    return response.data;
  },

  async getMySummary() {
    const response = await apiClient.get('/reports/my/summary');
    return response.data;
  },

  async getReportById(id: number | string) {
    const response = await apiClient.get(`/reports/${id}`);
    return response.data;
  },

  async getMyReportDetail(reference: string) {
    const response = await apiClient.get(`/reports/my/${encodeURIComponent(reference)}`);
    return response.data;
  },

  async downloadAttachment(referenceOrId: string | number, attachmentId?: string | number, filename?: string) {
    const url = attachmentId !== undefined
      ? `/reports/my/${encodeURIComponent(referenceOrId)}/attachments/${encodeURIComponent(attachmentId)}`
      : `/reports/attachments/${referenceOrId}/download`;
    const response = await apiClient.get(url, { responseType: 'blob' });
    const contentType = String(response.headers['content-type'] || 'application/octet-stream');
    const blob = new Blob([response.data], { type: contentType });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename || 'attachment';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
    return response;
  }
};

export const alertApi = {
  async getAlerts(params: any = {}) {
    const response = await apiClient.get('/alerts', { params });
    return response.data;
  },

  async getAlertById(id: number | string) {
    const response = await apiClient.get(`/alerts/${id}`);
    return response.data;
  },

  async submitCommunityAdvisory(data: any) {
    const response = await apiClient.post('/alerts/advisories', data);
    return response.data;
  }
};

export const verificationApi = {
  async verifyClaim(data: {
    claimText?: string;
    queryText?: string;
    contextInformation?: string;
    county?: string;
    sourceUrl?: string;
    sourceTitle?: string;
  }) {
    const payload = {
      ...data,
      claimText: data.claimText ?? data.queryText,
    };
    const response = await apiClient.post('/verifications', payload);
    return response.data;
  },

  async getHistory(params: any = {}) {
    const response = await apiClient.get('/verifications', { params });
    return response.data;
  },

  async getById(id: number | string) {
    const response = await apiClient.get(`/verifications/${id}`);
    return response.data;
  }
};

export const notificationApi = {
  async getAll() {
    const response = await apiClient.get('/notifications');
    const body = response.data;
    if (!Array.isArray(body.data)) {
      throw new Error('The notifications response is invalid.');
    }

    return {
      ...body,
      notifications: body.data.map((notification: {
        id: number;
        title: string;
        message: string;
        type: string;
        is_read: boolean;
        created_at: string;
      }) => ({
        id: notification.id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        isRead: notification.is_read,
        createdAt: notification.created_at
      }))
    };
  },

  async getUnreadCount() {
    const response = await apiClient.get('/notifications/unread-count');
    const unreadCount = response.data?.data?.unreadCount;
    if (typeof unreadCount !== 'number') {
      throw new Error('The unread notification count response is invalid.');
    }
    return { ...response.data, unreadCount };
  },

  async markAsRead(id: number | string) {
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return response.data;
  },

  async markAllAsRead() {
    const response = await apiClient.patch('/notifications/read-all');
    return response.data;
  },

  async getPreferences() {
    const response = await apiClient.get('/notifications/preferences');
    return response.data;
  },

  async updatePreferences(prefs: any) {
    const response = await apiClient.put('/notifications/preferences', prefs);
    return response.data;
  }
};

export const trustApi = {
  async getSources(params: any = {}) {
    const response = await apiClient.get('/trust/sources', { params });
    return response.data;
  },

  async getSourceById(id: number | string) {
    const response = await apiClient.get(`/trust/sources/${id}`);
    return response.data;
  },

  async createSource(data: any) {
    const response = await apiClient.post('/trust/sources', data);
    return response.data;
  },

  async updateSource(id: number | string, data: any) {
    const response = await apiClient.put(`/trust/sources/${id}`, data);
    return response.data;
  },

  async getProvenance(type: string, id: number | string) {
    const response = await apiClient.get(`/trust/provenance/${type}/${id}`);
    return response.data;
  },

  async getProvenanceDossier(entityType: string, entityId: number | string) {
    const response = await apiClient.get(`/trust/verify/${entityType}/${entityId}`);
    return response.data;
  },

  async getVerificationHistory(entityType: string, entityId: number | string) {
    const response = await apiClient.get(`/trust/verify/${entityType}/${entityId}/history`);
    return response.data;
  },

  async getVerificationReferences(entityType: string, entityId: number | string) {
    const response = await apiClient.get(`/trust/verify/${entityType}/${entityId}/references`);
    return response.data;
  },

  async executeVerificationAction(entityType: string, entityId: number | string, data: any) {
    const response = await apiClient.post(`/trust/verify/${entityType}/${entityId}`, data);
    return response.data;
  },

  async addReference(entityType: string, entityId: number | string, data: any) {
    const response = await apiClient.post(`/trust/verify/${entityType}/${entityId}/references`, data);
    return response.data;
  },

  async getVerificationQueue(params: any = {}) {
    const response = await apiClient.get('/trust/admin/queue', { params });
    return response.data;
  },

  async getVerificationStats() {
    const response = await apiClient.get('/trust/admin/stats');
    return response.data;
  }
};

export const participationApi = {
  // Petitions
  async getMyPetitions(params: any = {}) {
    const response = await apiClient.get('/participation/my-petitions', { params });
    return response.data;
  },

  async listPetitions(params: any = {}) {
    const response = await apiClient.get('/participation/petitions', { params });
    return response.data;
  },
  async getPetitions(params: any = {}) {
    const response = await apiClient.get('/participation/petitions', { params });
    return response.data;
  },

  async getPetition(id: number | string) {
    const response = await apiClient.get(`/participation/petitions/${id}`);
    return response.data;
  },
  async getPetitionById(id: number | string) {
    const response = await apiClient.get(`/participation/petitions/${id}`);
    return response.data;
  },
  /**
  async getPetitionById(id: number | string) {
    return this.getPetition(id);
  },**/
  async createPetition(data: any) {
    const response = await apiClient.post('/participation/petitions', data);
    return response.data;
  },

  async updatePetition(id: number | string, data: any) {
    const response = await apiClient.patch(`/participation/petitions/${id}`, data);
    return response.data;
  },

  async moderatePetition(id: number | string, data: any) {
    const response = await apiClient.post(`/participation/petitions/${id}/moderate`, data);
    return response.data;
  },

  async signPetition(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/participation/petitions/${id}/sign`, data);
    return response.data;
  },

  async withdrawSignature(id: number | string) {
    const response = await apiClient.delete(`/participation/petitions/${id}/sign`);
    return response.data;
  },

  async getSignatures(id: number | string, params: any = {}) {
    const response = await apiClient.get(`/participation/petitions/${id}/signatures`, { params });
    return response.data;
  },

  // Budget Hearings
  async listHearings(params: any = {}) {
    const response = await apiClient.get('/participation/hearings', { params });
    return response.data;
  },
  async getBudgetHearings(params: any = {}) {
    const response = await apiClient.get('/participation/hearings', { params });
    return response.data;
  },

  async getHearing(id: number | string) {
    const response = await apiClient.get(`/participation/hearings/${id}`);
    return response.data;
  },

  async createHearing(data: any) {
    const response = await apiClient.post('/participation/hearings', data);
    return response.data;
  },

  async updateHearing(id: number | string, data: any) {
    const response = await apiClient.patch(`/participation/hearings/${id}`, data);
    return response.data;
  },

  async cancelHearing(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/participation/hearings/${id}/cancel`, data);
    return response.data;
  },

  // Legislative Items & Feedback
  async listLegislativeItems(params: any = {}) {
    const response = await apiClient.get('/participation/legislative-items', { params });
    return response.data;
  },
  /**
  async getLegislativeItems(params: any = {}) {
    const response = await apiClient.get('/participation/legislative-items', { params });
    return response.data;
  },**/
  async getLegislativeItems(params: any = {}) {
    return this.listLegislativeItems(params);
  },
  async getLegislativeItem(id: number | string) {
    const response = await apiClient.get(`/participation/legislative-items/${id}`);
    return response.data;
  },
  async createLegislativeItem(data: any) {
    const response = await apiClient.post('/participation/legislative-items', data);
    return response.data;
  },
  async listFeedback(itemId: number | string, params: any = {}) {
    const response = await apiClient.get(`/participation/legislative-items/${itemId}/feedback`, { params });
    return response.data;
  },
  async submitFeedback(itemId: number | string, data: any) {
    const response = await apiClient.post(`/participation/legislative-items/${itemId}/feedback`, data);
    return response.data;
  },
  async submitLegislativeFeedback(itemId: number | string, data: any) {
    return this.submitFeedback(itemId, data);
  },
  async moderateFeedback(feedbackId: number | string, data: any) {
    const response = await apiClient.patch(`/participation/feedback/${feedbackId}/moderate`, data);
    return response.data;
  },
/** 
  async getLegislativeItem(id: number | string) {
    const response = await apiClient.get(`/participation/legislative-items/${id}`);
    return response.data;
  },

  async createLegislativeItem(data: any) {
    const response = await apiClient.post('/participation/legislative-items', data);
    return response.data;
  },

  async listFeedback(id: number | string, params: any = {}) {
    const response = await apiClient.get(`/participation/legislative-items/${id}/feedback`, { params });
    return response.data;
  },

  async submitFeedback(id: number | string, data: any) {
    const response = await apiClient.post(`/participation/legislative-items/${id}/feedback`, data);
    return response.data;
  },
  async submitLegislativeFeedback(id: number | string, data: any) {
    const response = await apiClient.post(`/participation/legislative-items/${id}/feedback`, data);
    return response.data;
  },

  async moderateFeedback(id: number | string, data: any) {
    const response = await apiClient.patch(`/participation/feedback/${id}/moderate`, data);
    return response.data;
  },**/

  // Statistics & Audits
  async getParticipationStats() {
    const response = await apiClient.get('/participation/stats');
    return response.data;
  },
  async getStats() {
    const response = await apiClient.get('/participation/stats');
    return response.data;
  },

  async getAudits(params: any = {}) {
    const response = await apiClient.get('/participation/audits', { params });
    return response.data;
  }
};

export const moderatorApi = {
  async getDashboard() {
    const response = await apiClient.get('/moderator/dashboard');
    return response.data;
  },

  async getQueue(params: any = {}) {
    const response = await apiClient.get('/moderator/queue', { params });
    return response.data;
  },

  async getSensitiveCases() {
    const response = await apiClient.get('/moderator/sensitive-cases');
    return response.data;
  },

  async getPetitions() {
    const response = await apiClient.get('/moderator/petitions');
    return response.data;
  },

  async getLegislative() {
    const response = await apiClient.get('/moderator/legislative');
    return response.data;
  },

  async getReports(params: any = {}) {
    const response = await apiClient.get('/moderator/reports', { params });
    const reportData = response.data.data;
    return {
      ...response.data,
      data: {
        ...(Array.isArray(reportData) ? {} : reportData),
        items: Array.isArray(reportData) ? reportData : reportData?.items || [],
        pagination: response.data.pagination || reportData?.pagination,
      },
    };
  },

  async updateReportStatus(id: number | string, data: any) {
    const response = await apiClient.patch(`/moderator/reports/${id}/status`, data);
    return response.data;
  },

  async addInternalNote(id: number | string, noteText: string) {
    const response = await apiClient.post(`/moderator/reports/${id}/notes`, { noteText });
    return response.data;
  },

  async moderatePetition(id: number | string, data: any) {
    const response = await apiClient.post(`/moderator/petitions/${id}/moderate`, data);
    return response.data;
  }
};

export const analystApi = {
  async getDashboard() {
    const response = await apiClient.get('/analyst/dashboard');
    return response.data;
  },

  async getInsights() {
    const response = await apiClient.get('/analyst/insights');
    return response.data;
  },

  async getReports(params: any = {}) {
    const response = await apiClient.get('/analyst/reports', { params });
    return response.data;
  },

  async getTrends(params: any = {}) {
    const response = await apiClient.get('/analyst/trends', { params });
    return response.data;
  },

  async getGeographic(params: any = {}) {
    const response = await apiClient.get('/analyst/geographic', { params });
    return response.data;
  },

  async createExport(data: any) {
    const response = await apiClient.post('/analyst/exports', data);
    return response.data;
  },

  async exportData(params: { dataset?: string; format?: string } | string = 'csv') {
    const payload = typeof params === 'string' ? { dataset: 'reports', format: params } : params;
    const format = payload.format || 'json';
    const response = await apiClient.post('/analyst/exports', payload, {
      responseType: format === 'csv' ? 'blob' : 'json',
      headers: format === 'csv' ? { Accept: 'text/csv' } : undefined
    });
    return response.data;
  }
};

export const countyLiaisonApi = {
  async getDashboard() {
    const response = await apiClient.get('/county-liaison/dashboard');
    return response.data;
  },

  async getReports(params: any = {}) {
    const response = await apiClient.get('/county-liaison/reports', { params });
    return response.data;
  },

  async updateReportStatus(id: number | string, data: any) {
    const response = await apiClient.patch(`/county-liaison/reports/${id}/status`, data);
    return response.data;
  },

  async addInternalNote(id: number | string, noteText: string) {
    const response = await apiClient.post(`/county-liaison/reports/${id}/notes`, { noteText });
    return response.data;
  },

  async getPetitions() {
    const response = await apiClient.get('/county-liaison/petitions');
    return response.data;
  },

  async getHearings() {
    const response = await apiClient.get('/county-liaison/hearings');
    return response.data;
  },

  async getActivities() {
    const response = await apiClient.get('/county-liaison/activities');
    return response.data;
  }
};

{/**export const governanceApi = {
  // Categories
  async listCategories(params: any = {}) {
    const response = await apiClient.get('/admin/categories', { params });
    return response.data;
  },
  async createCategory(data: any) {
    const response = await apiClient.post('/admin/categories', data);
    return response.data;
  },
  async updateCategory(id: number | string, data: any) {
    const response = await apiClient.put(`/admin/categories/${id}`, data);
    return response.data;
  },
  async archiveCategory(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/categories/${id}/archive`, data);
    return response.data;
  },

  // API Keys
  async listApiKeys() {
    const response = await apiClient.get('/admin/api-keys');
    return response.data;
  },
  async createApiKey(data: any) {
    const response = await apiClient.post('/admin/api-keys', data);
    return response.data;
  },
  async rotateApiKey(id: number | string) {
    const response = await apiClient.post(`/admin/api-keys/${id}/rotate`);
    return response.data;
  },
  async revokeApiKey(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/api-keys/${id}/revoke`, data);
    return response.data;
  },

  // Webhooks
  async listWebhooks() {
    const response = await apiClient.get('/admin/webhooks');
    return response.data;
  },
  async createWebhook(data: any) {
    const response = await apiClient.post('/admin/webhooks', data);
    return response.data;
  },
  async updateWebhook(id: number | string, data: any) {
    const response = await apiClient.put(`/admin/webhooks/${id}`, data);
    return response.data;
  },
  async deleteWebhook(id: number | string) {
    const response = await apiClient.delete(`/admin/webhooks/${id}`);
    return response.data;
  },
  async testWebhook(id: number | string) {
    const response = await apiClient.post(`/admin/webhooks/${id}/test`);
    return response.data;
  },
  async listDeliveries(id: number | string) {
    const response = await apiClient.get(`/admin/webhooks/${id}/deliveries`);
    return response.data;
  },

  // Security Policies
  async listSecurityPolicies() {
    const response = await apiClient.get('/admin/security-policies');
    return response.data;
  },
  async updateSecurityPolicies(data: any) {
    const response = await apiClient.put('/admin/security-policies', data);
    return response.data;
  },
  async getPolicyHistory(params: any = {}) {
    const response = await apiClient.get('/admin/security-policies/history', { params });
    return response.data;
  }
};

{/**export const adminUsersApi = {
  async getUsers(params: any = {}) {
    const response = await apiClient.get('/admin/users', { params });
    return response.data;
  },
  async getUserDetails(id: number | string) {
    const response = await apiClient.get(`/admin/users/${id}`);
    return response.data;
  },
  async getUserAudits(id: number | string, params: any = {}) {
    const response = await apiClient.get(`/admin/users/${id}/audits`, { params });
    return response.data;
  },
  async getGlobalAudits(params: any = {}) {
    const response = await apiClient.get('/admin/users/audits', { params });
    return response.data;
  },
  async getUserStats() {
    const response = await apiClient.get('/admin/users/stats');
    return response.data;
  },
  async updateUserRole(id: number | string, data: any) {
    const response = await apiClient.patch(`/admin/users/${id}/role`, data);
    return response.data;
  },
  async suspendUser(id: number | string, data: any) {
    const response = await apiClient.post(`/admin/users/${id}/suspend`, data);
    return response.data;
  },
  async reactivateUser(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/users/${id}/reactivate`, data);
    return response.data;
  },
  async updateLiaison(id: number | string, data: any) {
    const response = await apiClient.patch(`/admin/users/${id}/liaison`, data);
    return response.data;
  },
  async updateIdentity(id: number | string, data: any) {
    const response = await apiClient.patch(`/admin/users/${id}/identity`, data);
    return response.data;
  },
  async inviteStaff(data: any) {
    const response = await apiClient.post('/admin/users/invite', data);
    return response.data;
  }
};

{/** export const auditApi = {
  async listEvents(params: any = {}) {
    const response = await apiClient.get('/admin/audit', { params });
    return response.data;
  },
  async getEvent(id: number | string) {
    const response = await apiClient.get(`/admin/audit/${id}`);
    return response.data;
  },
  async verifyIntegrity(params: any = {}) {
    const response = await apiClient.get('/admin/audit/integrity', { params });
    return response.data;
  },
  async exportEvents(data: any) {
    const response = await apiClient.post('/admin/audit/export', data);
    return response.data;
  }
};

{/**export const adminAlertApi = {
  async getAlertSummary() {
    const response = await apiClient.get('/admin/alerts/summary');
    return response.data;
  },
  async getAdminAlerts(params: any = {}) {
    const response = await apiClient.get('/admin/alerts', { params });
    return response.data;
  },
  async getAdminAlertById(id: number | string) {
    const response = await apiClient.get(`/admin/alerts/${id}`);
    return response.data;
  },
  async createAlert(data: any) {
    const response = await apiClient.post('/admin/alerts', data);
    return response.data;
  },
  async updateAlert(id: number | string, data: any) {
    const response = await apiClient.put(`/admin/alerts/${id}`, data);
    return response.data;
  },
  async verifyAlert(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/alerts/${id}/verify`, data);
    return response.data;
  },
  async publishAlert(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/alerts/${id}/publish`, data);
    return response.data;
  },
  async archiveAlert(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/alerts/${id}/archive`, data);
    return response.data;
  }
};**/}

export const adminIncidentApi = {
  async listIncidents(params: any = {}) {
    const response = await apiClient.get('/admin/incidents', { params });
    return {
      ...response.data,
      incidents: response.data.data,
    };
  },
  async getAssignees() {
    const response = await apiClient.get('/admin/incidents/assignees');
    return response.data;
  },
  async getIncidentDetail(reference: string) {
    const response = await apiClient.get(`/admin/incidents/${encodeURIComponent(reference)}`);
    return {
      ...response.data,
      incident: response.data.data,
    };
  },
  async updateStatus(reference: string, data: any) {
    const response = await apiClient.patch(`/admin/incidents/${encodeURIComponent(reference)}/status`, data);
    return response.data;
  },
  async assignIncident(reference: string, data: any) {
    const response = await apiClient.post(`/admin/incidents/${encodeURIComponent(reference)}/assign`, data);
    return response.data;
  },
  async unassignIncident(reference: string, data: any = {}) {
    const response = await apiClient.post(`/admin/incidents/${encodeURIComponent(reference)}/unassign`, data);
    return response.data;
  },
  async addInternalNote(reference: string, data: any) {
    const response = await apiClient.post(`/admin/incidents/${encodeURIComponent(reference)}/internal-notes`, data);
    return response.data;
  },
  async addCitizenUpdate(reference: string, data: any) {
    const response = await apiClient.post(`/admin/incidents/${encodeURIComponent(reference)}/updates`, data);
    return response.data;
  },
  async createReferral(reference: string, data: any) {
    const response = await apiClient.post(`/admin/incidents/${encodeURIComponent(reference)}/referrals`, data);
    return response.data;
  },
  async updateReferralStatus(reference: string, referralId: string | number, data: any) {
    const response = await apiClient.patch(
      `/admin/incidents/${encodeURIComponent(reference)}/referrals/${encodeURIComponent(referralId)}`,
      data
    );
    return response.data;
  },
  async downloadAttachment(reference: string, attachmentId: string | number, filename?: string) {
    const response = await apiClient.get(
      `/admin/incidents/${encodeURIComponent(reference)}/attachments/${encodeURIComponent(attachmentId)}`,
      { responseType: 'blob' }
    );
    const contentType = String(response.headers['content-type'] || 'application/octet-stream');
    const blob = new Blob([response.data], { type: contentType });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename || 'attachment';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
  }
};

export const adminAlertApi = {
  async getAlertSummary() {
    const response = await apiClient.get('/admin/alerts/summary');
    return response.data;
  },
  async getAdminAlerts(params: any = {}) {
    const response = await apiClient.get('/admin/alerts', { params });
    return response.data;
  },
  async getAdminAlertById(id: number | string) {
    const response = await apiClient.get(`/admin/alerts/${id}`);
    return response.data;
  },
  async createAlert(data: any) {
    const response = await apiClient.post('/admin/alerts', data);
    return response.data;
  },
  async updateAlert(id: number | string, data: any) {
    const response = await apiClient.put(`/admin/alerts/${id}`, data);
    return response.data;
  },
  async verifyAlert(id: number | string, data: any) {
    const response = await apiClient.post(`/admin/alerts/${id}/verify`, data);
    return response.data;
  },
  async publishAlert(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/alerts/${id}/publish`, data);
    return response.data;
  },
  async archiveAlert(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/alerts/${id}/archive`, data);
    return response.data;
  }
};

export const adminMilestoneApi = {
  async createMilestone(data: {
    milestone_code: string;
    title: string;
    description: string;
    status: string;
    order_index: number;
    verification_criteria: string[];
  }) {
    const response = await apiClient.post('/admin/milestones', data);
    return response.data;
  },
  async getRoadmap() {
    const response = await apiClient.get('/admin/milestones');
    return response.data;
  },
  async getMilestoneDetails(id: number | string) {
    const response = await apiClient.get(`/admin/milestones/${id}`);
    return response.data;
  },
  async approveMilestone(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/milestones/${id}/approve`, data);
    return response.data;
  },
  async rejectMilestone(id: number | string, data: any) {
    const response = await apiClient.post(`/admin/milestones/${id}/reject`, data);
    return response.data;
  },
  async reportRegression(id: number | string, data: any) {
    const response = await apiClient.post(`/admin/milestones/${id}/regression`, data);
    return response.data;
  },
  async updateMilestoneDefinition(id: number | string, data: any) {
    const response = await apiClient.put(`/admin/milestones/${id}`, data);
    return response.data;
  }
};

export const adminAnalyticsApi = {
  async getAdminOverview(params: any = {}) {
    const response = await apiClient.get('/analytics/admin/overview', { params });
    return response.data;
  },
  async getAdminReportTrends(params: any = {}) {
    const response = await apiClient.get('/analytics/admin/reports', { params });
    return response.data;
  },
  async getAdminCategoryStats(params: any = {}) {
    const response = await apiClient.get('/analytics/admin/categories', { params });
    return response.data;
  },
  async getAdminStatusStats(params: any = {}) {
    const response = await apiClient.get('/analytics/admin/status', { params });
    return response.data;
  },
  async getAdminGeographyStats(params: any = {}) {
    const response = await apiClient.get('/analytics/admin/geography', { params });
    return response.data;
  },
  async getAdminAlertStats(params: any = {}) {
    const response = await apiClient.get('/analytics/admin/alerts', { params });
    return response.data;
  }
};

export const adminUsersApi = {
  async getUsers(params: any = {}) {
    const response = await apiClient.get('/admin/users', { params });
    return response.data;
  },
  async getUserDetails(id: number | string) {
    const response = await apiClient.get(`/admin/users/${id}`);
    return response.data;
  },
  async getUserAudits(id: number | string, params: any = {}) {
    const response = await apiClient.get(`/admin/users/${id}/audits`, { params });
    return response.data;
  },
  async getGlobalAudits(params: any = {}) {
    const response = await apiClient.get('/admin/users/audits', { params });
    return response.data;
  },
  async getUserStats() {
    const response = await apiClient.get('/admin/users/stats');
    return response.data;
  },
  async updateUserRole(id: number | string, data: any) {
    const response = await apiClient.patch(`/admin/users/${id}/role`, data);
    return response.data;
  },
  async suspendUser(id: number | string, data: any) {
    const response = await apiClient.post(`/admin/users/${id}/suspend`, data);
    return response.data;
  },
  async reactivateUser(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/users/${id}/reactivate`, data);
    return response.data;
  },
  async provisionCountyLiaison(id: number | string, data: any) {
    const response = await apiClient.patch(`/admin/users/${id}/liaison`, data);
    return response.data;
  },
  async updateIdentityVerification(id: number | string, data: any) {
    const response = await apiClient.patch(`/admin/users/${id}/identity`, data);
    return response.data;
  },
  async updateLiaison(id: number | string, data: any) {
    return this.provisionCountyLiaison(id, data);
  },
  async updateIdentity(id: number | string, data: any) {
    return this.updateIdentityVerification(id, data);
  },
  async inviteStaff(data: any) {
    const response = await apiClient.post('/admin/users/invite', data);
    return response.data;
  }
};

export const auditApi = {
  async listEvents(params: any = {}) {
    const response = await apiClient.get('/admin/audit', { params });
    return response.data;
  },
  async getEvent(id: number | string) {
    const response = await apiClient.get(`/admin/audit/${id}`);
    return response.data;
  },
  async verifyIntegrity(params: any = {}) {
    const response = await apiClient.get('/admin/audit/integrity', { params });
    return response.data;
  },
  async exportEvents(data: any) {
    const response = await apiClient.post('/admin/audit/export', data);
    return response.data;
  }
};

export const securityMonitoringApi = {
  async listEvents(params: any = {}) {
    const response = await apiClient.get('/admin/security-events', { params });
    return response.data;
  },
  async getStats() {
    const response = await apiClient.get('/admin/security-events/stats');
    return response.data;
  },
  async getEvent(id: number | string) {
    const response = await apiClient.get(`/admin/security-events/${id}`);
    return response.data;
  },
  async updateStatus(id: number | string, data: any) {
    const response = await apiClient.patch(`/admin/security-events/${id}/status`, data);
    return response.data;
  }
};

export const governanceApi = {
  async listCategories(params: any = {}) {
    const response = await apiClient.get('/admin/categories', { params });
    return response.data;
  },
  async createCategory(data: any) {
    const response = await apiClient.post('/admin/categories', data);
    return response.data;
  },
  async updateCategory(id: number | string, data: any) {
    const response = await apiClient.put(`/admin/categories/${id}`, data);
    return response.data;
  },
  async archiveCategory(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/categories/${id}/archive`, data);
    return response.data;
  },
  async listApiKeys() {
    const response = await apiClient.get('/admin/api-keys');
    return response.data;
  },
  async createApiKey(data: any) {
    const response = await apiClient.post('/admin/api-keys', data);
    return response.data;
  },
  async rotateApiKey(id: number | string) {
    const response = await apiClient.post(`/admin/api-keys/${id}/rotate`);
    return response.data;
  },
  async revokeApiKey(id: number | string, data: any = {}) {
    const response = await apiClient.post(`/admin/api-keys/${id}/revoke`, data);
    return response.data;
  },
  async listWebhooks() {
    const response = await apiClient.get('/admin/webhooks');
    return response.data;
  },
  async createWebhook(data: any) {
    const response = await apiClient.post('/admin/webhooks', data);
    return response.data;
  },
  async testWebhook(id: number | string) {
    const response = await apiClient.post(`/admin/webhooks/${id}/test`);
    return response.data;
  },
  async deleteWebhook(id: number | string) {
    const response = await apiClient.delete(`/admin/webhooks/${id}`);
    return response.data;
  },
  async updateWebhook(id: number | string, data: any) {
    const response = await apiClient.put(`/admin/webhooks/${id}`, data);
    return response.data;
  },
  async listDeliveries(id: number | string) {
    const response = await apiClient.get(`/admin/webhooks/${id}/deliveries`);
    return response.data;
  },
  async listSecurityPolicies() {
    const response = await apiClient.get('/admin/security-policies');
    return response.data;
  },
  async updateSecurityPolicies(data: any) {
    const response = await apiClient.put('/admin/security-policies', data);
    return response.data;
  },
  async getPolicyHistory(params: any = {}) {
    const response = await apiClient.get('/admin/security-policies/history', { params });
    return response.data;
  }
};

export const adminApi = {
  async getDashboardSummary(params: any = {}) {
    const response = await apiClient.get('/admin/dashboard/summary', { params });
    return response.data;
  },
  async getDashboard() {
    const response = await apiClient.get('/admin/dashboard');
    return response.data;
  },

  async getIncidents(params: any = {}) {
    const response = await apiClient.get('/admin/incidents', { params });
    return response.data;
  },

  async getIncidentById(id: number | string) {
    const response = await apiClient.get(`/admin/incidents/${id}`);
    return response.data;
  },

  async updateIncidentStatus(id: number | string, data: any) {
    const response = await apiClient.patch(`/admin/incidents/${id}/status`, data);
    return response.data;
  },

  async assignIncident(id: number | string, data: any) {
    const response = await apiClient.post(`/admin/incidents/${id}/assign`, data);
    return response.data;
  },

  async addInternalNote(id: number | string, noteText: string, visibility: string = 'internal') {
    const response = await apiClient.post(`/admin/incidents/${id}/notes`, { noteText, visibility });
    return response.data;
  },

  async getUsers(params: any = {}) {
    const response = await apiClient.get('/admin/users', { params });
    return response.data;
  },

  async updateUserRole(id: number | string, role: string) {
    const response = await apiClient.patch(`/admin/users/${id}/role`, { role });
    return response.data;
  },

  async updateUserStatus(id: number | string, status: string) {
    const response = await apiClient.patch(`/admin/users/${id}/status`, { status });
    return response.data;
  },

  async getAuditEvents(params: any = {}) {
    const response = await apiClient.get('/admin/audit/events', { params });
    return response.data;
  },

  async verifyAuditHash(id: number | string) {
    const response = await apiClient.get(`/admin/audit/events/${id}/verify-hash`);
    return response.data;
  },

  async getSecurityEvents(params: any = {}) {
    const response = await apiClient.get('/admin/security/events', { params });
    return response.data;
  },

  async getSecurityPolicies() {
    const response = await apiClient.get('/admin/governance/policies');
    return response.data;
  },

  async updateSecurityPolicy(policyKey: string, data: any) {
    const response = await apiClient.put(`/admin/governance/policies/${policyKey}`, data);
    return response.data;
  },

  async createAlert(alertData: any) {
    const response = await apiClient.post('/admin/alerts', alertData);
    return response.data;
  },

  async updateAlertStatus(id: number | string, status: string) {
    const response = await apiClient.patch(`/admin/alerts/${id}/status`, { status });
    return response.data;
  },

  // --- Article 4 Public API ---
  async getThematicAreas() {
    const response = await apiClient.get('/thematic-areas');
    return response.data;
  },

  async getThematicArea(identifier: string | number) {
    const response = await apiClient.get(`/thematic-areas/${identifier}`);
    return response.data;
  },

  async getThematicAreaFocusAreas(identifier: string | number) {
    const response = await apiClient.get(`/thematic-areas/${identifier}/focus-areas`);
    return response.data;
  },

  async getFocusAreas() {
    const response = await apiClient.get('/focus-areas');
    return response.data;
  },

  async getFocusArea(identifier: string | number) {
    const response = await apiClient.get(`/focus-areas/${identifier}`);
    return response.data;
  },

  async getProgrammes(params: any = {}) {
    const response = await apiClient.get('/programmes', { params });
    return response.data;
  },

  async getProgramme(identifier: string | number) {
    const response = await apiClient.get(`/programmes/${identifier}`);
    return response.data;
  },

  // --- Article 4 Admin API ---
  async getAdminThematicAreas() {
    const response = await apiClient.get('/admin/thematic-areas');
    return response.data;
  },

  async getAdminThematicArea(id: number | string) {
    const response = await apiClient.get(`/admin/thematic-areas/${id}`);
    return response.data;
  },

  async createAdminThematicArea(data: any) {
    const response = await apiClient.post('/admin/thematic-areas', data);
    return response.data;
  },

  async updateAdminThematicArea(id: number | string, data: any) {
    const response = await apiClient.put(`/admin/thematic-areas/${id}`, data);
    return response.data;
  },

  async toggleAdminThematicAreaStatus(id: number | string) {
    const response = await apiClient.patch(`/admin/thematic-areas/${id}/toggle-status`);
    return response.data;
  },

  async deleteAdminThematicArea(id: number | string) {
    const response = await apiClient.delete(`/admin/thematic-areas/${id}`);
    return response.data;
  },

  async getAdminFocusAreas(params: any = {}) {
    const response = await apiClient.get('/admin/focus-areas', { params });
    return response.data;
  },

  async getAdminFocusArea(id: number | string) {
    const response = await apiClient.get(`/admin/focus-areas/${id}`);
    return response.data;
  },

  async createAdminFocusArea(data: any) {
    const response = await apiClient.post('/admin/focus-areas', data);
    return response.data;
  },

  async updateAdminFocusArea(id: number | string, data: any) {
    const response = await apiClient.put(`/admin/focus-areas/${id}`, data);
    return response.data;
  },

  async toggleAdminFocusAreaStatus(id: number | string) {
    const response = await apiClient.patch(`/admin/focus-areas/${id}/toggle-status`);
    return response.data;
  },

  async deleteAdminFocusArea(id: number | string) {
    const response = await apiClient.delete(`/admin/focus-areas/${id}`);
    return response.data;
  },

  async getAdminProgrammes(params: any = {}) {
    const response = await apiClient.get('/admin/programmes', { params });
    return response.data;
  },

  async getAdminProgramme(id: number | string) {
    const response = await apiClient.get(`/admin/programmes/${id}`);
    return response.data;
  },

  async createAdminProgramme(data: any) {
    const response = await apiClient.post('/admin/programmes', data);
    return response.data;
  },

  async updateAdminProgramme(id: number | string, data: any) {
    const response = await apiClient.put(`/admin/programmes/${id}`, data);
    return response.data;
  },

  async toggleAdminProgrammeStatus(id: number | string) {
    const response = await apiClient.patch(`/admin/programmes/${id}/toggle-status`);
    return response.data;
  },

  async deleteAdminProgramme(id: number | string) {
    const response = await apiClient.delete(`/admin/programmes/${id}`);
    return response.data;
  }
};

export const thematicAreaApi = {
  getThematicAreas: () => apiClient.get('/thematic-areas').then(r => r.data),
  getThematicArea: (identifier: string | number) => apiClient.get(`/thematic-areas/${identifier}`).then(r => r.data),
  getThematicAreaFocusAreas: (identifier: string | number) => apiClient.get(`/thematic-areas/${identifier}/focus-areas`).then(r => r.data),
  getFocusAreas: () => apiClient.get('/focus-areas').then(r => r.data),
  getFocusArea: (identifier: string | number) => apiClient.get(`/focus-areas/${identifier}`).then(r => r.data),
};

export const programmeApi = {
  getProgrammes: (params: any = {}) => apiClient.get('/programmes', { params }).then(r => r.data),
  getPublicProgrammes: (params: any = {}) => apiClient.get('/programmes', { params }).then(r => r.data),
  getProgramme: (identifier: string | number) => apiClient.get(`/programmes/${identifier}`).then(r => r.data),
};

export const contactApi = {
  getContactInfo: () => apiClient.get('/organisation/contact').then(r => r.data),
  getSocialMedia: () => apiClient.get('/organisation/social-media').then(r => r.data),
  getCategories: () => apiClient.get('/contact/categories').then(r => r.data),
  submitEnquiry: (data: any) => apiClient.post('/contact/enquiries', data).then(r => r.data),
};

export const thematicApi = {
  getThematicAreas: thematicAreaApi.getThematicAreas,
  getThematicArea: thematicAreaApi.getThematicArea,
  getThematicAreaFocusAreas: thematicAreaApi.getThematicAreaFocusAreas,
  getFocusAreas: thematicAreaApi.getFocusAreas,
  getFocusArea: thematicAreaApi.getFocusArea,
};

export const socialMediaApi = {
  getSocialMedia: () => apiClient.get('/organisation/social-media').then(r => r.data),
  getPublicLinks: () => apiClient.get('/organisation/social-media').then(r => r.data),
};

export const organisationApi = {
  getPublicDetails: () => apiClient.get('/organisation/details').then(r => r.data),
};

export const subscriptionApi = {
  getCategories: () => apiClient.get('/subscriptions/categories').then(r => r.data),
  subscribe: (data: any) => apiClient.post('/subscriptions/subscribe', data).then(r => r.data),
  verify: (token: string) => apiClient.get(`/subscriptions/verify/${token}`).then(r => r.data),
  getPreferences: (token: string) => apiClient.get(`/subscriptions/manage/${token}`).then(r => r.data),
  updatePreferences: (tokenOrData: string | { token: string; category_ids?: number[] }, data?: { categories?: number[]; category_ids?: number[] }) => {
    const token = typeof tokenOrData === 'string' ? tokenOrData : tokenOrData.token;
    const payload = typeof tokenOrData === 'string' ? data : tokenOrData;
    return apiClient.put(`/subscriptions/manage/${token}`, payload).then(r => r.data);
  },
  unsubscribe: (token: string, reason?: string) => apiClient.post(`/subscriptions/unsubscribe/${token}`, { reason }).then(r => r.data),
};

export const newsletterApi = {
  getCategories: () => apiClient.get('/subscriptions/categories').then(r => r.data),
  subscribe: (data: {
    email: string;
    name?: string;
    categories?: (number | string)[];
    category_ids?: number[];
    consent: boolean;
    consent_given?: boolean;
  }) => apiClient.post('/subscriptions/subscribe', data).then(r => r.data),
  verify: (token: string) => apiClient.get(`/subscriptions/verify/${token}`).then(r => r.data),
  getPreferences: (token: string) => apiClient.get(`/subscriptions/manage/${token}`).then(r => r.data),
  updatePreferences: (token: string, data: { categories?: number[]; category_ids?: number[] }) =>
    apiClient.put(`/subscriptions/manage/${token}`, data).then(r => r.data),
  unsubscribe: (token: string, reason?: string) =>
    apiClient.post(`/subscriptions/unsubscribe/${token}`, { reason }).then(r => r.data),
};

export const adminContactApi = {
  getSettings: () => apiClient.get('/admin/organisation/settings').then(r => r.data),
  updateSettings: (data: any) => apiClient.put('/admin/organisation/settings', data).then(r => r.data),
  getSocialAccounts: (params: any = {}) => apiClient.get('/admin/social-media', { params }).then(r => r.data),
  createSocialAccount: (data: any) => apiClient.post('/admin/social-media', data).then(r => r.data),
  updateSocialAccount: (id: number | string, data: any) => apiClient.put(`/admin/social-media/${id}`, data).then(r => r.data),
  toggleSocialAccountStatus: (id: number | string) => apiClient.patch(`/admin/social-media/${id}/toggle-status`).then(r => r.data),
  deleteSocialAccount: (id: number | string) => apiClient.delete(`/admin/social-media/${id}`).then(r => r.data),
  getEnquiries: (params: any = {}) => apiClient.get('/admin/contact-enquiries', { params }).then(r => r.data),
  getEnquiry: (id: number | string) => apiClient.get(`/admin/contact-enquiries/${id}`).then(r => r.data),
  updateEnquiryStatus: (id: number | string, data: any) => apiClient.patch(`/admin/contact-enquiries/${id}/status`, data).then(r => r.data),
  deleteEnquiry: (id: number | string) => apiClient.delete(`/admin/contact-enquiries/${id}`).then(r => r.data),
};

export const adminSubscriberApi = {
  getSubscribers: (params: any = {}) => apiClient.get('/admin/subscribers', { params }).then(r => r.data),
  updateSubscriberStatus: (id: number | string, status: string) =>
    apiClient.patch(`/admin/subscribers/${id}/status`, { status }).then(r => r.data),
  deleteSubscriber: (id: number | string) => apiClient.delete(`/admin/subscribers/${id}`).then(r => r.data),
  exportSubscribers: (params: any = {}) =>
    apiClient.get('/admin/subscribers/export', { params, responseType: 'blob' }),
  getCategories: () => apiClient.get('/admin/subscription-categories').then(r => r.data),
  createCategory: (data: any) => apiClient.post('/admin/subscription-categories', data).then(r => r.data),
  updateCategory: (id: number | string, data: any) =>
    apiClient.put(`/admin/subscription-categories/${id}`, data).then(r => r.data),
  toggleCategoryStatus: (id: number | string) =>
    apiClient.patch(`/admin/subscription-categories/${id}/toggle-status`).then(r => r.data),
};

export const seoApi = {
  getPublicConfig: () => apiClient.get('/seo/public').then(r => r.data),
};

export const adminSeoApi = {
  getSettings: () => apiClient.get('/admin/seo/settings').then(r => r.data),
  updateSettings: (data: unknown) => apiClient.put('/admin/seo/settings', data).then(r => r.data),
  updatePage: (pageKey: string, data: unknown) =>
    apiClient.put(`/admin/seo/pages/${encodeURIComponent(pageKey)}`, data).then(r => r.data),
};

export const api = {
  ...adminApi,
  ...thematicAreaApi,
  ...programmeApi,
  ...contactApi,
  ...newsletterApi,
  ...adminContactApi,
  ...adminSubscriberApi,
  ...seoApi,
  ...adminSeoApi,
};
