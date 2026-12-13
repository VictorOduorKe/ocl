import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck, ExternalLink } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import NotificationItem from './NotificationItem';

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationDropdown({ isOpen, onClose }: NotificationDropdownProps) {
  const { recentNotifications, loadingRecent, fetchRecentNotifications, markAsRead, markAllAsRead } = useNotifications();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchRecentNotifications();
    }
  }, [isOpen, fetchRecentNotifications]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-lg border border-slate-200 z-50 overflow-hidden"
    >
      <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Notifications</h3>
        <button
          onClick={() => markAllAsRead()}
          className="text-[11px] font-semibold text-navy-800 hover:text-navy-950 flex items-center gap-1"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          Mark all read
        </button>
      </div>

      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
        {loadingRecent ? (
          <div className="p-6 text-center text-xs text-slate-500">Loading notifications...</div>
        ) : recentNotifications.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">No recent notifications</div>
        ) : (
          recentNotifications.map(notification => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onRead={markAsRead}
            />
          ))
        )}
      </div>

      <div className="p-2.5 bg-slate-50 border-t border-slate-200 text-center">
        <Link
          to="/notifications"
          onClick={onClose}
          className="text-xs font-semibold text-navy-800 hover:text-navy-950 inline-flex items-center gap-1"
        >
          View all notifications <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
