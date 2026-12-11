import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { SlidersHorizontal, Search, X, SearchX } from 'lucide-react'
import { Seo, PageHeader, Breadcrumbs, Button, Drawer, EmptyState, ErrorState, Select, HealthDisclaimer } from '@/components/ui'
import { ProductGrid } from '@/components/product/ProductCard'
import { useAsync } from '@/hooks/useAsync'
import { catalogService } from '@/services'
import { cx } from '@/utils/format'

const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'discount', label: 'Biggest discount' },
  { value: 'name', label: 'Name A–Z' },
]
const PRICE_RANGES = [
  { label: 'Under ₹500', min: '', max: '499' },
  { label: '₹500 – ₹999', min: '500', max: '999' },
  { label: '₹1,000 and above', min: '1000', max: '' },
]

/** Toggle a value in a comma-separated list param. */
const toggleIn = (csv, v) => {
  const set = new Set((csv || '').split(',').filter(Boolean))
  set.has(v) ? set.delete(v) : set.add(v)
  return [...set].join(',')
}

function Filters({ params, set, categories, concerns }) {
  const has = (key, v) => (params.get(key) || '').split(',').includes(v)
  const Group = ({ title, children }) => (
    <fieldset className="border-b border-line pb-5">
      <legend className="mb-3 font-sans text-sm font-bold uppercase tracking-wider text-plum-800">{title}</legend>
      <div className="space-y-2.5">{children}</div>
    </fieldset>
  )
  const Check = ({ checked, onChange, label }) => (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-ink">
      <input type="checkbox" checked={checked} onChange={onChange} className="size-[18px] accent-plum-700" />
      {label}
    </label>
  )
  return (
    <div className="space-y-5">
      <Group title="Concern">
        {concerns.map((c) => <Check key={c.id} label={c.name} checked={has('concern', c.slug)} onChange={() => set({ concern: toggleIn(params.get('concern'), c.slug) })} />)}
      </Group>
      <Group title="Category">
        {categories.map((c) => <Check key={c.id} label={c.name} checked={has('category', c.slug)} onChange={() => set({ category: toggleIn(params.get('category'), c.slug) })} />)}
      </Group>
      <Group title="Price">
        {PRICE_RANGES.map((r) => {
          const active = (params.get('minPrice') || '') === r.min && (params.get('maxPrice') || '') === r.max
          return <Check key={r.label} label={r.label} checked={active} onChange={() => set(active ? { minPrice: '', maxPrice: '' } : { minPrice: r.min, maxPrice: r.max })} />
        })}
      </Group>
      <Group title="Availability">
        <Check label="In stock only" checked={params.get('inStock') === 'true'} onChange={() => set({ inStock: params.get('inStock') === 'true' ? '' : 'true' })} />
      </Group>
    </div>
  )
}

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [q, setQ] = useState(params.get('q') || '')
  useEffect(() => setQ(params.get('q') || ''), [params])

  const meta = useAsync(() => Promise.all([catalogService.listCategories(), catalogService.listConcerns()]), [])
  const [categories, concerns] = meta.data || [[], []]
  const key = params.toString()
  const { data, loading, error, reload } = useAsync(() => catalogService.listProducts(Object.fromEntries(params)), [key])

  /** Merge changes into the URL (empty values are removed). */
  const set = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next, { replace: true })
  }
  const clearAll = () => setParams({}, { replace: true })

  const activeChips = [
    ...(params.get('q') ? [{ label: `“${params.get('q')}”`, clear: () => set({ q: '' }) }] : []),
    ...(params.get('concern') || '').split(',').filter(Boolean).map((s) => ({ label: concerns.find((c) => c.slug === s)?.name || s, clear: () => set({ concern: toggleIn(params.get('concern'), s) }) })),
    ...(params.get('category') || '').split(',').filter(Boolean).map((s) => ({ label: categories.find((c) => c.slug === s)?.name || s, clear: () => set({ category: toggleIn(params.get('category'), s) }) })),
    ...(params.get('minPrice') || params.get('maxPrice') ? [{ label: 'Price range', clear: () => set({ minPrice: '', maxPrice: '' }) }] : []),
    ...(params.get('inStock') ? [{ label: 'In stock', clear: () => set({ inStock: '' }) }] : []),
  ]

  const singleConcern = concerns.find((c) => c.slug === params.get('concern'))
  const title = singleConcern ? singleConcern.name : 'Shop all products'

  return (
    <>
      <Seo title={singleConcern ? `${singleConcern.name} products` : 'Shop'} description={singleConcern ? `${singleConcern.short}. Browse Nutrivixa products for ${singleConcern.name.toLowerCase()}.` : 'Browse the full Nutrivixa range of women\'s health supplements, drink mixes, gummies and herbal teas.'} />
      <PageHeader title={title} intro={singleConcern?.short || 'Supplements, drink mixes and teas for women\'s hormonal health and everyday wellness.'}>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, ...(singleConcern ? [{ label: singleConcern.name }] : [])]} />
      </PageHeader>

      <div className="container-x">
        {/* Category pills */}
        <div className="no-scrollbar sticky top-[var(--header-h)] z-30 -mx-4 mb-6 flex gap-2 overflow-x-auto bg-surface/90 px-4 py-2.5 backdrop-blur-lg sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none">
          <button type="button" onClick={() => setFiltersOpen(true)} className="flex shrink-0 items-center gap-1.5 rounded-full bg-aubergine px-4 py-2 text-sm font-semibold text-white lg:hidden"><SlidersHorizontal className="size-4" aria-hidden /> Filters{activeChips.length ? ` (${activeChips.length})` : ''}</button>
          <button type="button" onClick={() => set({ category: '' })} className={cx('shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition', !params.get('category') ? 'bg-mist text-aubergine ring-1 ring-plum-300' : 'bg-white text-ink-soft ring-1 ring-line')}>All</button>
          {categories.map((c) => (
            <button key={c.id} type="button" onClick={() => set({ category: params.get('category') === c.slug ? '' : c.slug })} aria-pressed={params.get('category') === c.slug} className={cx('shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition', params.get('category') === c.slug ? 'bg-mist text-aubergine ring-1 ring-plum-300' : 'bg-white text-ink-soft ring-1 ring-line')}>
              {c.name}
            </button>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="neo sticky top-[calc(var(--header-h)+16px)] rounded-3xl p-6">
              <Filters params={params} set={set} categories={categories} concerns={concerns} />
              {activeChips.length > 0 && <Button variant="ghost" size="sm" className="mt-4 w-full" onClick={clearAll}>Clear all filters</Button>}
            </div>
          </aside>

          <section aria-label="Products">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <form role="search" onSubmit={(e) => { e.preventDefault(); set({ q: q.trim() }) }} className="relative flex-1">
                <label htmlFor="shop-q" className="sr-only">Search products</label>
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
                <input id="shop-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or ingredient" className="neo-in h-12 w-full rounded-full pl-11 pr-4 outline-none focus:ring-2 focus:ring-berry-400" />
              </form>
              <div className="flex gap-3">
                <Select aria-label="Sort products" value={params.get('sort') || 'featured'} onChange={(e) => set({ sort: e.target.value === 'featured' ? '' : e.target.value })} options={SORTS} className="hidden min-w-48 flex-1 sm:block" />
              </div>
            </div>

            <div className="mb-5 flex flex-wrap items-center gap-2" aria-live="polite">
              <p className="mr-2 text-sm text-ink-soft">{loading ? 'Loading products…' : `${data?.total ?? 0} product${data?.total === 1 ? '' : 's'}`}</p>
              {activeChips.map((c) => (
                <button key={c.label} type="button" onClick={c.clear} className="inline-flex items-center gap-1 rounded-full bg-plum-100 px-3 py-1 text-xs font-semibold text-plum-800 hover:bg-plum-200" aria-label={`Remove filter ${c.label}`}>
                  {c.label} <X className="size-3" aria-hidden />
                </button>
              ))}
            </div>

            {error ? (
              <ErrorState error={error} onRetry={reload} />
            ) : !loading && data?.items.length === 0 ? (
              <EmptyState icon={SearchX} title="No products match" action={<Button onClick={clearAll}>Clear filters</Button>}>
                Try a different search term or remove a filter to see more products.
              </EmptyState>
            ) : (
              <ProductGrid products={data?.items || []} loading={loading} count={8} className="lg:grid-cols-3 xl:grid-cols-3" />
            )}
            <HealthDisclaimer className="mt-10" />
          </section>
        </div>
      </div>

      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters & sort" side="bottom"
        footer={<div className="flex gap-3"><Button variant="secondary" className="flex-1" onClick={clearAll}>Clear</Button><Button className="flex-1" onClick={() => setFiltersOpen(false)}>Show {data?.total ?? ''} results</Button></div>}>
        <Select label="Sort by" className="mb-6" value={params.get('sort') || 'featured'} onChange={(e) => set({ sort: e.target.value === 'featured' ? '' : e.target.value })} options={SORTS} />
        <Filters params={params} set={set} categories={categories} concerns={concerns} />
      </Drawer>
    </>
  )
}
