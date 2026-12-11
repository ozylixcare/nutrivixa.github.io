import { useParams } from 'react-router'
import { Clock, Share2 } from 'lucide-react'
import { Seo, Breadcrumbs, ImageSlot, HealthDisclaimer, PageLoader, ErrorState, Badge, PlaceholderChip, Button } from '@/components/ui'
import { ArticleCard } from '@/components/home/Sections'
import { useAsync } from '@/hooks/useAsync'
import { contentService } from '@/services'
import { useToast } from '@/context/ToastContext'
import { formatDate } from '@/utils/format'
import { absoluteUrl } from '@/config/env'
import { BRAND } from '@/config/brand'
import NotFound from './NotFound'

/** Renders article body blocks: { type: 'p' | 'h2' | 'h3' | 'ul' | 'ol' }. */
function Body({ blocks }) {
  return (
    <div className="prose-nv">
      {blocks.map((b, i) => {
        if (b.type === 'h2') return <h2 key={i}>{b.text}</h2>
        if (b.type === 'h3') return <h3 key={i}>{b.text}</h3>
        if (b.type === 'ul') return <ul key={i}>{b.items.map((t) => <li key={t}>{t}</li>)}</ul>
        if (b.type === 'ol') return <ol key={i}>{b.items.map((t) => <li key={t}>{t}</li>)}</ol>
        return <p key={i}>{b.text}</p>
      })}
    </div>
  )
}

export default function Article() {
  const { slug } = useParams()
  const toast = useToast()
  const { data: a, loading, error, reload } = useAsync(() => contentService.article(slug), [slug])
  if (loading) return <PageLoader />
  if (error?.status === 404) return <NotFound />
  if (error) return <div className="container-x py-16"><ErrorState error={error} onRetry={reload} /></div>

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.excerpt,
    datePublished: a.publishedAt,
    author: { '@type': 'Organization', name: BRAND.name },
    publisher: { '@type': 'Organization', name: BRAND.name },
    mainEntityOfPage: absoluteUrl(`/blog/${a.slug}`),
  }
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: a.title, url: window.location.href })
      else { await navigator.clipboard.writeText(window.location.href); toast('Link copied', { type: 'info' }) }
    } catch { /* cancelled */ }
  }
  return (
    <>
      <Seo title={a.title} description={a.excerpt} type="article" jsonLd={ld} />
      <article className="container-x max-w-3xl py-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Journal', to: '/blog' }, { label: a.title }]} />
        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-3 text-sm text-ink-soft">
            <Badge className="capitalize">{a.category.replace('-', ' ')}</Badge>
            <span className="flex items-center gap-1"><Clock className="size-4" aria-hidden /> {a.readMins} min read</span>
            <span>{formatDate(a.publishedAt)}</span>
          </div>
          <h1 className="mt-4 text-4xl leading-tight sm:text-5xl">{a.title}</h1>
          <p className="mt-4 text-lg text-ink-soft">{a.excerpt}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <PlaceholderChip>Draft — pending medical review</PlaceholderChip>
            <Button size="sm" variant="secondary" onClick={share}><Share2 className="size-4" /> Share</Button>
          </div>
        </header>
        <ImageSlot image={a.image} ratio="wide" className="mt-8" priority label="Article image — add in admin" />
        <div className="mt-8"><Body blocks={a.body} /></div>
        <HealthDisclaimer className="mt-10" />
      </article>
      {a.related?.length > 0 && (
        <section className="container-x py-10" aria-labelledby="rel-a">
          <h2 id="rel-a" className="mb-6 text-3xl">Keep reading</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{a.related.map((r) => <ArticleCard key={r.id} article={r} />)}</div>
        </section>
      )}
    </>
  )
}
