import React, { useState } from 'react';
import { Download, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import { analystApi } from '../../services/api';

export default function AnalystExportsPage() {
  const [dataset, setDataset] = useState('reports');
  const [format, setFormat] = useState<'json' | 'csv'>('json');
  const [exporting, setExporting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleExport = async (e: React.FormEvent) => {
    e.preventDefault();
    setExporting(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      if (format === 'csv') {
        const response = await analystApi.exportData({ dataset, format: 'csv' });
        const blob = new Blob([response], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `civicwatch_${dataset}_export.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setSuccessMessage('CSV report generated and downloaded. Action logged to audit trail.');
      } else {
        const res = await analystApi.exportData({ dataset, format: 'json' });
        const exportData = res?.data || res;
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `civicwatch_${dataset}_export.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setSuccessMessage('JSON dataset generated and downloaded. Action logged to audit trail.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error executing export request.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-stone-200">
        <h1 className="text-xl sm:text-2xl font-bold text-navy-950 font-serif tracking-tight">
          Authorized Data Exports
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Export anonymized incident records and county aggregations for external analysis or official reports.
        </p>
      </div>

      <div className="max-w-2xl bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-6">
        {successMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleExport} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-navy-950 uppercase tracking-wider mb-1.5">
              Select Dataset Scope
            </label>
            <select
              value={dataset}
              onChange={(e) => setDataset(e.target.value)}
              className="w-full text-xs p-2.5 bg-stone-50 border border-stone-300 rounded-lg text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-700"
            >
              <option value="reports">Anonymized Incident Reports (All Categories)</option>
              <option value="counties">County Aggregation & Volume Distribution</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-950 uppercase tracking-wider mb-1.5">
              Export Format
            </label>
            <div className="flex items-center gap-4 text-xs font-medium text-stone-700">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="format"
                  value="json"
                  checked={format === 'json'}
                  onChange={() => setFormat('json')}
                  className="text-emerald-700 focus:ring-emerald-700"
                />
                <span>JSON (Standard API Payload)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="format"
                  value="csv"
                  checked={format === 'csv'}
                  onChange={() => setFormat('csv')}
                  className="text-emerald-700 focus:ring-emerald-700"
                />
                <span>CSV (Spreadsheet compatible)</span>
              </label>
            </div>
          </div>

          <div className="p-3 bg-stone-50 rounded-lg border border-stone-200 text-[11px] text-stone-500 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              All data exports automatically trigger an immutable <code>ANALYST_EXPORT</code> audit event in the platform security ledger with your authenticated user ID and timestamp.
            </span>
          </div>

          <button
            type="submit"
            disabled={exporting}
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-900 hover:bg-emerald-950 text-white text-xs font-semibold rounded-lg transition-colors shadow-xs disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-emerald-200" />
            <span>{exporting ? 'Generating Authorized Export...' : 'Generate & Download Export'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
