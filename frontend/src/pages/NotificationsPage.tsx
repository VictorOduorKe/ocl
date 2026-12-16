import React, { useCallback, useState, useEffect } from 'react';
import { notificationApi } from '../services/api';
import { Notification } from '../types';
import { AlertCircle, Bell, CheckCheck, RotateCcw } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

export default function NotificationsPage() {
  const { fetchUnreadCount } = useNotifications();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await notificationApi.getAll();
      if (!response.success || !Array.isArray(response.notifications)) {
        throw new Error(response.message || 'The notifications response was invalid.');
      }
      setNotifications(response.notifications);
    } catch (requestError: any) {
      setError(requestError.message || 'Could not load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function handleMarkAll() {
    setSaving(true);
    setError(null);
    try {
      const response = await notificationApi.markAllAsRead();
      if (!response.success) {
        throw new Error(response.message || 'Could not update notifications.');
      }
      setNotifications((previous) => previous.map((notification) => ({ ...notification, isRead: true })));
      await fetchUnreadCount();
    } catch (requestError: any) {
      setError(requestError.message || 'Could not mark notifications as read.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <div className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Notifications</h1>
            <p className="text-xs text-slate-500 mt-0.5">Alerts, report updates, and civic announcements.</p>
          </div>
          <button
            type="button"
            disabled={saving || notifications.length === 0}
            onClick={handleMarkAll}
            className="inline-flex min-h-10 items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-navy-50 rounded-lg border border-navy-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Mark all read'}
          </button>
        </div>

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
            <span className="inline-flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0" />{error}</span>
            <button type="button" onClick={loadNotifications} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-300 bg-white px-3 font-semibold">
              <RotateCcw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center text-slate-500 text-sm" role="status">Loading notifications...</div>
        ) : error ? null : notifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-900">No notifications</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">You are completely up to date.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
            {notifications.map((n) => (
              <div key={n.id} className={`p-4 flex items-start gap-3 ${!n.isRead ? 'bg-amber-50/30' : ''}`}>
                <div className="w-8 h-8 rounded-lg bg-navy-50 text-navy-900 flex items-center justify-center shrink-0 mt-0.5">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">{n.title}</p>
                    <time className="text-[10px] text-slate-400" dateTime={n.createdAt}>
                      {new Date(n.createdAt).toLocaleDateString()}
                    </time>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
