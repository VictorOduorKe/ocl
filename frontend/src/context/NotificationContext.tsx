import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { notificationApi } from '../services/api';
import { Notification } from '../types';

interface NotificationContextType {
  unreadCount: number;
  recentNotifications: Notification[];
  loadingRecent: boolean;
  fetchUnreadCount: () => Promise<void>;
  fetchRecentNotifications: () => Promise<void>;
  markAsRead: (id: number | string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [recentNotifications, setRecentNotifications] = useState<Notification[]>([]);
  const [loadingRecent, setLoadingRecent] = useState<boolean>(false);
  const isFetchingRef = useRef<boolean>(false);

  const fetchUnreadCount = useCallback(async () => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    try {
      const data = await notificationApi.getUnreadCount();
      if (typeof data.unreadCount === 'number') {
        setUnreadCount(data.unreadCount);
      }
    } catch {
      // Ignore network errors during polling
    }
  }, [user]);

  const fetchRecentNotifications = useCallback(async () => {
    if (!user) {
      setRecentNotifications([]);
      return;
    }
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setLoadingRecent(true);
    try {
      const data = await notificationApi.getAll();
      if (data && Array.isArray(data.notifications)) {
        setRecentNotifications(data.notifications.slice(0, 5));
        if (typeof data.unreadCount === 'number') {
          setUnreadCount(data.unreadCount);
        }
      }
    } catch {
      // Gracefully handle
    } finally {
      setLoadingRecent(false);
      isFetchingRef.current = false;
    }
  }, [user]);

  const markAsRead = useCallback(async (notificationId: number | string) => {
    try {
      await notificationApi.markAsRead(notificationId);
      setRecentNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('[NotificationContext] markAsRead error:', err);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await notificationApi.markAllAsRead();
      setRecentNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('[NotificationContext] markAllAsRead error:', err);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 45000);
      return () => clearInterval(interval);
    }
  }, [user, fetchUnreadCount]);

  const value: NotificationContextType = {
    unreadCount,
    recentNotifications,
    loadingRecent,
    fetchUnreadCount,
    fetchRecentNotifications,
    markAsRead,
    markAllAsRead
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications(): NotificationContextType {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

export default NotificationContext;
