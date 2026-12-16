import React, { useState, useEffect } from 'react';
import { alertApi } from '../../services/api';
import { CivicAlert } from '../../types';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AlertCard from '../../components/alerts/AlertCard';
import { KENYAN_COUNTIES, ALERT_CATEGORIES } from '../../constants/alertConstants';
import { Radio, Search, Filter } from 'lucide-react';
import { useSeoPageData } from '../../seo/SeoContext';
import SeoPageContent from '../../seo/SeoPageContent';

export default function AlertsFeedPage() {
  const { data: initialAlerts } = useSeoPageData<CivicAlert[]>('alerts');
  const [alerts, setAlerts] = useState<CivicAlert[]>(initialAlerts ?? []);
  const [loading, setLoading] = useState(!initialAlerts);
  const [countyFilter, setCountyFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchAlerts() {
      try {
        const res = await alertApi.getAlerts({
          county: countyFilter !== 'All' ? countyFilter : undefined,
          category: categoryFilter !== 'ALL' ? categoryFilter : undefined,
        });
        if (res.data) {
          setAlerts(res.data);
        }
      } catch (err) {
        console.error('Failed to load alerts:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchAlerts();
  }, [countyFilter, categoryFilter]);

  const filteredAlerts = alerts.filter(a =>
    !searchQuery || a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <main className="flex-1 page-container py-8 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center shrink-0">
              <Radio className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Civic Alerts & Notices
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Targeted county public service notices, utility downtimes, and official advisories.
              </p>
            </div>
          </div>
        </div>

        <SeoPageContent pageKey="alerts" />

        {/* Filter Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search active alerts..."
              className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-navy-800"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <select
              value={countyFilter}
              onChange={(e) => setCountyFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-navy-800"
            >
              {KENYAN_COUNTIES.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Counties' : c}</option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-navy-800"
            >
              {ALERT_CATEGORIES.map((cat) => (
                <option key={cat.key} value={cat.key}>{cat.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Alerts Grid */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-sm">Loading civic alerts...</div>
        ) : filteredAlerts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <Radio className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-900">No active alerts</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              There are no matching public notices or advisories for the selected criteria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAlerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
