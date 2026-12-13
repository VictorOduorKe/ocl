import React from 'react';
import { Bell, AlertTriangle, ShieldCheck, Info } from 'lucide-react';
import { Notification } from '../../types';

interface NotificationItemProps {
  notification: Notification;
  onRead?: (id: number | string) => void;
}

export default function NotificationItem({ notification, onRead }: NotificationItemProps) {
  const getIcon = () => {
    switch (notification.type) {
      case 'alert':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'verification':
        return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
      case 'status_update':
        return <Info className="w-4 h-4 text-blue-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div
      onClick={() => onRead && onRead(notification.id)}
      className={`p-3 border-b border-slate-100 flex items-start gap-3 cursor-pointer hover:bg-slate-50 transition-colors ${
        !notification.isRead ? 'bg-amber-50/40' : ''
      }`}
    >
      <div className="p-1.5 bg-white rounded-lg border border-slate-200 mt-0.5">
        {getIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-900 truncate">{notification.title}</p>
          {!notification.isRead && (
            <span className="w-2 h-2 rounded-full bg-gold-500 shrink-0"></span>
          )}
        </div>
        <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{notification.message}</p>
        <span className="text-[10px] text-slate-400 mt-1 block">
          {new Date(notification.createdAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}
