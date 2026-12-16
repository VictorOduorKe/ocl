import React from 'react';
import { useSeoContext } from './SeoContext';

export default function SeoPageContent({ pageKey }: { pageKey: string }) {
  const { config } = useSeoContext();
  const page = config?.pages.find((candidate) => candidate.page_key === pageKey);
  if (!page || (!page.summary && !page.introduction && page.faqs.length === 0)) return null;

  return (
    <section className="page-container py-6 space-y-4" aria-label="More information">
      {page.summary && <p className="text-sm leading-relaxed text-slate-700">{page.summary}</p>}
      {page.introduction && <p className="text-sm leading-relaxed text-slate-700">{page.introduction}</p>}
      {page.faqs.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Frequently asked questions</h2>
          {page.faqs.map((faq, index) => (
            <article key={`${pageKey}-${index}`} className="space-y-1">
              <h3 className="font-semibold text-slate-900">{faq.question}</h3>
              <p className="text-sm leading-relaxed text-slate-700">{faq.answer}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
