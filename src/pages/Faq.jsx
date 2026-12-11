import { Seo, PageHeader, Breadcrumbs, Accordion, PageLoader, ErrorState, Button } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { contentService } from '@/services'

export default function Faq() {
  const { data, loading, error, reload } = useAsync(() => contentService.faqs(), [])
  if (loading) return <PageLoader />
  if (error) return <div className="container-x py-16"><ErrorState error={error} onRetry={reload} /></div>
  const groups = [...new Set(data.map((f) => f.category))]
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: data.filter((f) => !f.a.includes('[')).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
  return (
    <>
      <Seo title="Frequently asked questions" description="Answers to common questions about Nutrivixa products, orders, shipping, returns and your account." jsonLd={ld} />
      <PageHeader title="Frequently asked questions">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'FAQ' }]} />
      </PageHeader>
      <div className="container-x max-w-4xl space-y-10">
        {groups.map((g) => (
          <section key={g} aria-labelledby={`faq-${g}`}>
            <h2 id={`faq-${g}`} className="mb-4 text-2xl">{g}</h2>
            <Accordion items={data.filter((f) => f.category === g)} />
          </section>
        ))}
        <div className="flat rounded-3xl p-6 text-center">
          <p className="font-semibold text-plum-900">Still have a question?</p>
          <Button to="/contact" className="mt-4">Contact us</Button>
        </div>
      </div>
    </>
  )
}
