import { useSearchParams } from 'react-router'
import { BookOpen } from 'lucide-react'
import { Seo, PageHeader, Breadcrumbs, ErrorState, EmptyState, Skeleton, HealthDisclaimer } from '@/components/ui'
import { ArticleCard } from '@/components/home/Sections'
import { useAsync } from '@/hooks/useAsync'
import { contentService } from '@/services'
import { cx } from '@/utils/format'

export default function Blog() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || ''
  const { data, loading, error, reload } = useAsync(() => contentService.articles({ category }), [category])
  const cats = data?.categories || []
  const current = cats.find((c) => c.slug === category)
  return (
    <>
      <Seo title={current ? `${current.name} articles` : 'Health journal'} description="Plain-language articles on PCOS, the menstrual cycle and hormonal health from the Nutrivixa health journal." />
      <PageHeader eyebrow="Health education" title={current ? current.name : 'Health journal'} intro="Clear, practical reading on PCOS, the menstrual cycle and hormonal health. Articles are general information, not medical advice.">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Journal', to: '/blog' }, ...(current ? [{ label: current.name }] : [])]} />
      </PageHeader>
      <div className="container-x">
        <div className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Filter by topic">
          {[{ slug: '', name: 'All topics' }, ...cats].map((c) => (
            <button key={c.slug} type="button" aria-pressed={category === c.slug} onClick={() => setParams(c.slug ? { category: c.slug } : {})} className={cx('shrink-0 rounded-full px-4 py-2 text-sm font-semibold', category === c.slug ? 'neo-in text-berry-700' : 'neo-sm text-plum-800')}>
              {c.name}
            </button>
          ))}
        </div>
        {error ? <ErrorState error={error} onRetry={reload} /> : loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-96" />)}</div>
        ) : data.items.length === 0 ? (
          <EmptyState icon={BookOpen} title="No articles yet">New articles in this topic are coming soon.</EmptyState>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((a) => <ArticleCard key={a.id} article={a} />)}</div>
        )}
        <HealthDisclaimer className="mt-12" />
      </div>
    </>
  )
}
