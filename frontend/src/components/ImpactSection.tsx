import React from 'react';

export default function ImpactSection() {
  const stats = [
    { value: '47', label: 'Kenyan Counties Supported' },
    { value: '16', label: 'Roadmap Delivery Milestones' },
    { value: '100%', label: 'Immutable Audit Trail Coverage' },
    { value: '< 2s', label: 'AI Verification Analysis Latency' },
  ];

  return (
    <section className="py-14 bg-navy-950 text-white border-b border-navy-800">
      <div className="page-container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((s, idx) => (
            <div key={idx} className="p-4">
              <div className="text-3xl sm:text-4xl font-black text-gold-400 mb-1">{s.value}</div>
              <div className="text-xs text-slate-300 font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
