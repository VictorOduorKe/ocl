import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ReportForm from '../components/reports/ReportForm';
import ReportSuccess from '../components/reports/ReportSuccess';
import { PlusCircle } from 'lucide-react';

export default function NewReportPage() {
  const [submittedReport, setSubmittedReport] = useState<any>(null);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
        {!submittedReport && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center shrink-0">
              <PlusCircle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Report an Issue or Civic Concern
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Submit public service disruptions, infrastructure failures, or governance concerns across all 47 Kenyan counties.
              </p>
            </div>
          </div>
        )}

        {submittedReport ? (
          <ReportSuccess
            reportResult={submittedReport}
            onReset={() => setSubmittedReport(null)}
          />
        ) : (
          <ReportForm onSuccess={(report) => setSubmittedReport(report)} />
        )}
      </main>
    </div>
  );
}
