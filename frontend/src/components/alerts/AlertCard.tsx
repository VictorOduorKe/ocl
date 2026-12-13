import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, MapPin, Clock } from 'lucide-react';
import { CivicAlert } from '../../types';
import AlertBadge from './AlertBadge';

export default function AlertCard({ alert }: { alert: CivicAlert }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <AlertBadge severity={alert.severity} />
        <span className="text-xs text-slate-400 flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {new Date(alert.createdAt).toLocaleDateString()}
        </span>
      </div>
      <h3 className="text-sm font-bold text-slate-900 mb-1">{alert.title}</h3>
      <p className="text-xs text-slate-600 mb-4 line-clamp-2">{alert.summary}</p>
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
        <span className="text-slate-500 flex items-center gap-1 font-medium">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          {alert.county || 'National'}
        </span>
        <Link
          to={`/alerts/${alert.id}`}
          className="text-navy-900 font-bold hover:text-navy-950 hover:underline"
        >
          View Details →
        </Link>
      </div>
    </div>
  );
}
