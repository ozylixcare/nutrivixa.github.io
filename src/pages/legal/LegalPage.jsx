import { FileWarning } from 'lucide-react'
import { Seo, PageHeader, Breadcrumbs } from '@/components/ui'
import { LEGAL } from './legalContent'

/** Renders one of the draft legal documents with a visible DRAFT banner. */
export default function LegalPage({ docKey }) {
  const doc = LEGAL[docKey]
  return (
    <>
      <Seo title={doc.title} description={doc.description} />
      <PageHeader title={doc.title}>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: doc.title }]} />
      </PageHeader>
      <div className="container-x max-w-3xl">
        <div role="note" className="mb-8 flex gap-3 rounded-2xl border-2 border-dashed border-berry-400 bg-berry-300/10 p-4 text-sm text-berry-700">
          <FileWarning className="size-5 shrink-0" aria-hidden />
          <p><strong>DRAFT — not yet approved.</strong> This page is an outline for layout purposes. The final text will be provided and approved by Nutrivixa before launch. Items in [brackets] are still to be confirmed.</p>
        </div>
        <div className="flat prose-nv rounded-3xl p-6 sm:p-10">
          <p className="text-sm">Last updated: [date of approval]</p>
          {doc.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {s.p.map((t) => <p key={t}>{t}</p>)}
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
