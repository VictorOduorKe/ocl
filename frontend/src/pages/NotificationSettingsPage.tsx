import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function NotificationSettingsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
        <h1 className="text-2xl font-black text-slate-900 pb-4 border-b border-slate-200">
          Notification Preferences
        </h1>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <label className="flex items-center gap-3 text-xs text-slate-700">
            <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-navy-900" />
            <span>Receive critical county civic alerts via email</span>
          </label>
          <label className="flex items-center gap-3 text-xs text-slate-700">
            <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-navy-900" />
            <span>Notify me when my incident reports change status</span>
          </label>
          <label className="flex items-center gap-3 text-xs text-slate-700">
            <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-navy-900" />
            <span>Updates on signed public petitions</span>
          </label>
        </div>
      </main>
      <Footer />
    </div>
  );
}
