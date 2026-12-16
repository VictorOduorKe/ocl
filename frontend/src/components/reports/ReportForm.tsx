import React, { useState, useEffect } from 'react';
import { reportApi } from '../../services/api';
import { ReportCategory } from '../../types';
import { KENYAN_COUNTIES } from '../../constants/alertConstants';
import { AlertCircle, Upload, CheckCircle2 } from 'lucide-react';

export default function ReportForm({ onSuccess }: { onSuccess: (report: { reference: string }) => void }) {
  const [categories, setCategories] = useState<ReportCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    county: 'Nairobi',
    subcounty: '',
    ward: '',
    locationAddress: '',
    severity: 'medium',
    incidentDate: new Date().toISOString().split('T')[0],
    isAnonymous: false,
  });

  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await reportApi.getCategories();
        if (res.data) {
          setCategories(res.data);
          if (res.data.length > 0) {
            setFormData(prev => ({ ...prev, categoryId: String(res.data[0].id) }));
          }
        }
      } catch (err: any) {
        console.error('Failed to load categories:', err);
      }
    }
    fetchCategories();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.title.trim() || !formData.description.trim()) {
      setErrorMessage('Please provide a title and detailed description.');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('categoryId', formData.categoryId);
      data.append('county', formData.county);
      data.append('subCounty', formData.subcounty);
      data.append('ward', formData.ward);
      data.append('locationAddress', formData.locationAddress);
      data.append('severity', formData.severity);
      data.append('incidentDate', formData.incidentDate);
      data.append('isAnonymous', formData.isAnonymous ? '1' : '0');

      files.forEach((file) => {
        data.append('attachments[]', file);
      });

      const res = await reportApi.createReport(data);
      if (res.success && res.data?.report?.reference) {
        onSuccess(res.data.report);
      } else {
        setErrorMessage(res.message || 'The report was submitted, but its tracking reference was not returned.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error occurred during submission.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
          Incident Title
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g. Major water pipeline leakage near Kibera DC grounds"
          required
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Category
          </label>
          <select
            value={formData.categoryId}
            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Severity Level
          </label>
          <select
            value={formData.severity}
            onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
          >
            <option value="low">Low - Minor Inconvenience</option>
            <option value="medium">Medium - Standard Public Service Issue</option>
            <option value="high">High - Serious Disruptions</option>
            <option value="critical">Critical - Emergency / Threat to Life</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            County
          </label>
          <select
            value={formData.county}
            onChange={(e) => setFormData({ ...formData, county: e.target.value })}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
          >
            {KENYAN_COUNTIES.filter(c => c !== 'All').map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Sub-County / Constituency
          </label>
          <input
            type="text"
            value={formData.subcounty}
            onChange={(e) => setFormData({ ...formData, subcounty: e.target.value })}
            placeholder="e.g. Langata"
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Ward / Local Landmark
          </label>
          <input
            type="text"
            value={formData.ward}
            onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
            placeholder="e.g. Nairobi West"
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
          Incident Description & Impact
        </label>
        <textarea
          rows={4}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Please describe the issue thoroughly with relevant context, dates, and affected residents..."
          required
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-800"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
          Photo Evidence / Attachments (Optional)
        </label>
        <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:border-navy-500 transition-colors cursor-pointer bg-slate-50">
          <input
            type="file"
            multiple
            onChange={(e) => {
              if (e.target.files) {
                setFiles(Array.from(e.target.files));
              }
            }}
            className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-navy-900 file:text-white hover:file:bg-navy-950"
          />
          {files.length > 0 && (
            <p className="text-xs text-emerald-700 mt-2 font-semibold">
              {files.length} file(s) selected
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <input
          type="checkbox"
          id="isAnonymous"
          checked={formData.isAnonymous}
          onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
          className="w-4 h-4 text-navy-900 border-slate-300 rounded focus:ring-navy-800"
        />
        <label htmlFor="isAnonymous" className="text-xs text-slate-600 font-medium">
          Submit anonymously (protects whistleblower identity from public records)
        </label>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-navy-900 text-white font-bold text-sm rounded-xl hover:bg-navy-950 transition-colors border-b-2 border-gold-500 shadow-sm disabled:opacity-50"
        >
          {loading ? 'Submitting Report...' : 'Submit Incident Report'}
        </button>
      </div>
    </form>
  );
}
