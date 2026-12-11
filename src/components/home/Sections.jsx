import { useState } from 'react'
import { Link } from 'react-router'
import { concernIcon } from '@/components/ui/concernIcons'
import { ArrowRight, Check, Leaf, ListChecks, BadgePercent, BookOpenCheck, Truck, ShieldCheck } from 'lucide-react'
import { Button, ImageSlot, SectionHeading, Stars, Price, Badge, Accordion, PlaceholderChip, Tabs, FormAlert } from '@/components/ui'
import { ProductGrid } from '@/components/product/ProductCard'
import { useReveal } from '@/hooks/useReveal'
import { contentService } from '@/services'
import { rules, validate } from '@/utils/validation'
import { formatDate, formatMoney, cx } from '@/utils/format'

function Reveal({ className, children, delay = 0 }) {
  const ref = useReveal()
  return <div ref={ref} className={cx('reveal', className)} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

/* ---------- Shop by concern ---------- */
export function ShopByConcern({ concerns }) {
  return (
    <section className="section container-x" aria-labelledby="concern-h">
      <SectionHeading eyebrow="Shop by concern" title={<span id="concern-h">What would you like support with?</span>} intro="Start with what matters to you. Each collection brings together products made for that part of your routine." />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {concerns.map((c, i) => {
          const Icon = concernIcon(c.icon)
          return (
            <Reveal key={c.id} delay={i * 60}>
              <Link to={`/shop?concern=${c.slug}`} className="group neo flex h-full flex-col items-center rounded-3xl p-5 text-center transition hover:-translate-y-1 hover:shadow-[var(--shadow-neo-lg)]">
                <span className="neo-in grid size-16 place-items-center rounded-full text-berry-600 transition group-hover:text-leaf-600">
                  <Icon className="size-7" aria-hidden />
                </span>
                <span className="mt-4 font-display text-lg font-semibold text-plum-800">{c.name}</span>
                <span className="mt-1 text-xs text-ink-soft">{c.short}</span>
              </Link>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

/* ---------- Product spotlight ---------- */
export function ProductSpotlight({ product }) {
  if (!product) return null
  const tiers = product.tiers || []
  return (
    <section className="section" aria-labelledby="spot-h">
      <div className="container-x">
        <div className="neo-lg grid items-center gap-8 overflow-hidden rounded-[2rem] p-5 sm:p-8 lg:grid-cols-2 lg:gap-14 lg:p-12">
          <Reveal>
            <ImageSlot image={product.images?.[0]} ratio="square" label="Product image — add in admin" />
          </Reveal>
          <Reveal delay={100}>
            <p className="eyebrow">Product spotlight</p>
            <h2 id="spot-h" className="mt-2 text-3xl sm:text-4xl">{product.name}</h2>
            {product.isSample && <div className="mt-2"><PlaceholderChip>Sample product</PlaceholderChip></div>}
            <p className="mt-4 text-ink-soft">{product.short}</p>
            <ul className="mt-5 space-y-2">
              {product.benefits.slice(0, 3).map((b) => (
                <li key={b} className="flex gap-2 text-sm text-ink"><Check className="mt-0.5 size-4 shrink-0 text-leaf-600" aria-hidden />{b}</li>
              ))}
            </ul>
            <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
              {tiers.map((t) => (
                <div key={t.minQty} className="neo-in rounded-2xl p-3 text-center">
                  <p className="text-xs font-bold text-plum-700">{t.label}</p>
                  <p className="mt-1 font-extrabold text-plum-900">{formatMoney(product.price * (1 - t.discountPct / 100))}</p>
                  <p className="text-[11px] text-leaf-700">{t.discountPct ? `Save ${t.discountPct}%` : 'per unit'}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Price value={product.price} mrp={product.mrp} size="lg" />
              <Button to={`/product/${product.slug}`}>View product <ArrowRight className="size-4" /></Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------- Product portfolio ---------- */
export function ProductPortfolio({ products, loading }) {
  const pick = (fn) => products.filter(fn).slice(0, 8)
  const tabs = [
    { label: 'Bestsellers', content: <ProductGrid products={pick((p) => p.bestseller)} loading={loading} count={4} /> },
    { label: 'New arrivals', content: <ProductGrid products={pick((p) => p.isNew)} loading={loading} count={4} /> },
    { label: 'All products', content: <ProductGrid products={products.slice(0, 8)} loading={loading} count={8} /> },
  ]
  return (
    <section className="section container-x" aria-labelledby="portfolio-h">
      <SectionHeading eyebrow="Our products" title={<span id="portfolio-h">The Nutrivixa portfolio</span>} intro="Supplements, drink mixes and teas made for women's everyday routines." action={<Button to="/shop" variant="secondary">Shop all <ArrowRight className="size-4" /></Button>} />
      <Tabs tabs={tabs} />
    </section>
  )
}

/* ---------- Benefits ---------- */
const BENEFITS = [
  { icon: ListChecks, title: 'Clear labels', text: 'Every ingredient is listed with its amount and why it is there.' },
  { icon: BadgePercent, title: 'Volume savings', text: 'Buy 2 or 3+ of a product and save automatically.' },
  { icon: BookOpenCheck, title: 'Learn as you go', text: 'Plain-language articles on PCOS, cycles and hormones.' },
  { icon: Truck, title: 'Doorstep delivery', text: 'Track every order from your account. [Delivery areas to be confirmed]' },
]
export function Benefits() {
  return (
    <section className="section container-x" aria-labelledby="benefits-h">
      <SectionHeading align="center" eyebrow="Benefits" title={<span id="benefits-h">Made to fit into real life</span>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((b, i) => (
          <Reveal key={b.title} delay={i * 80}>
            <div className="neo h-full rounded-3xl p-6">
              <span className="neo-in grid size-14 place-items-center rounded-2xl text-berry-600"><b.icon className="size-6" aria-hidden /></span>
              <h3 className="mt-5 text-xl">{b.title}</h3>
              <p className="mt-2 text-sm text-ink-soft">{b.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------- How it works ---------- */
const STEPS = [
  { title: 'Choose your focus', text: 'Shop by concern or explore the full range. Each product page explains who it is for.' },
  { title: 'Check with your doctor', text: 'Share the ingredient list with your doctor, especially if you take medication.' },
  { title: 'Build a steady routine', text: 'Take it consistently, alongside balanced meals, movement and rest.' },
]
export function HowItWorks() {
  return (
    <section className="section" aria-labelledby="how-h">
      <div className="container-x">
        <div className="rounded-[2rem] bg-gradient-to-br from-plum-800 to-plum-950 px-6 py-12 text-white sm:px-12 sm:py-16">
          <p className="eyebrow text-berry-300">How it works</p>
          <h2 id="how-h" className="mt-2 text-3xl text-white sm:text-4xl">Three simple steps</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 100}>
                <li className="h-full rounded-3xl bg-white/8 p-6 ring-1 ring-white/15 backdrop-blur">
                  <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-leaf-300 to-leaf-500 font-display text-xl font-bold text-plum-950">{i + 1}</span>
                  <h3 className="mt-4 text-xl text-white">{s.title}</h3>
                  <p className="mt-2 text-sm text-plum-100">{s.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ---------- Key ingredients ---------- */
const INGREDIENTS = [
  { name: 'Myo-inositol', text: 'A B-vitamin-like compound found naturally in foods such as citrus fruits and beans.' },
  { name: 'Magnesium', text: 'Contributes to normal muscle function and to the reduction of tiredness and fatigue.' },
  { name: 'Vitamin B6', text: 'Contributes to the regulation of hormonal activity.' },
  { name: 'Folate', text: 'Contributes to normal blood formation and cell division.' },
  { name: 'Iron', text: 'Contributes to the normal formation of red blood cells.' },
  { name: 'Spearmint', text: 'A refreshing, caffeine-free herb enjoyed as a tea.' },
]
export function KeyIngredients() {
  return (
    <section className="section container-x" aria-labelledby="ingr-h">
      <SectionHeading eyebrow="Key ingredients" title={<span id="ingr-h">What goes into our formulas</span>} intro="Ingredient amounts are shown on each product page." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {INGREDIENTS.map((ing, i) => (
          <Reveal key={ing.name} delay={i * 60}>
            <div className="neo h-full rounded-3xl p-5">
              <ImageSlot image={{ src: '', alt: `${ing.name} ingredient image` }} ratio="card" rounded="rounded-2xl" label={false} />
              <h3 className="mt-4 text-lg">{ing.name}</h3>
              <p className="mt-1 text-sm text-ink-soft">{ing.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------- Why Nutrivixa ---------- */
export function WhyNutrivixa() {
  const points = [
    { title: 'Designed for women', text: 'Our range focuses on the phases and needs of women\'s health.' },
    { title: 'Transparent ingredient lists', text: 'We publish what is inside, how much, and why.' },
    { title: 'Quality and manufacturing', text: '[Manufacturing and quality details to be provided by Nutrivixa]', placeholder: true },
    { title: 'Certifications', text: '[Only certifications Nutrivixa actually holds will be listed here]', placeholder: true },
  ]
  return (
    <section className="section container-x" aria-labelledby="why-h">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <Reveal><ImageSlot image={{ src: '', alt: 'Lifestyle image — to be added' }} ratio="portrait" label="Lifestyle image — add in admin" /></Reveal>
        <div>
          <SectionHeading eyebrow="Why Nutrivixa" title={<span id="why-h">Care you can read the label on</span>} />
          <ul className="space-y-4">
            {points.map((p, i) => (
              <Reveal key={p.title} delay={i * 80}>
                <li className="neo-sm flex gap-4 rounded-2xl p-5">
                  <ShieldCheck className="mt-0.5 size-6 shrink-0 text-leaf-600" aria-hidden />
                  <div>
                    <h3 className="font-sans text-base font-bold text-plum-900">{p.title} {p.placeholder && <PlaceholderChip />}</h3>
                    <p className="mt-1 text-sm text-ink-soft">{p.text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
          <Button to="/about" variant="secondary" className="mt-6">Our story <ArrowRight className="size-4" /></Button>
        </div>
      </div>
    </section>
  )
}

/* ---------- Reviews (placeholders until real reviews exist) ---------- */
export function ReviewsSection({ reviews }) {
  return (
    <section className="section container-x" aria-labelledby="reviews-h">
      <SectionHeading eyebrow="Reviews" title={<span id="reviews-h">What customers say</span>} intro="Verified customer reviews will appear here after launch. The cards below are placeholders that show the layout." />
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {reviews.slice(0, 3).map((r) => (
          <figure key={r.id} className="neo w-[80%] shrink-0 snap-start rounded-3xl p-6 sm:w-auto">
            <div className="flex items-center justify-between"><Stars value={r.rating} /><PlaceholderChip>Placeholder</PlaceholderChip></div>
            <blockquote className="mt-4 text-sm text-ink-soft">“{r.body}”</blockquote>
            <figcaption className="mt-4 text-sm font-bold text-plum-800">{r.author}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

/* ---------- Articles ---------- */
export function ArticleCard({ article }) {
  return (
    <article className="group neo relative flex h-full flex-col rounded-3xl p-3 transition hover:-translate-y-1">
      <ImageSlot image={article.image} ratio="card" rounded="rounded-2xl" label={false} />
      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-center gap-2 text-xs text-ink-soft">
          <Badge tone="plum" className="capitalize">{article.category.replace('-', ' ')}</Badge>
          <span>{article.readMins} min read</span>
        </div>
        <h3 className="mt-3 text-lg leading-snug">
          <Link to={`/blog/${article.slug}`} className="after:absolute after:inset-0 after:content-[''] group-hover:text-berry-700">{article.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-ink-soft">{article.excerpt}</p>
        <p className="mt-auto pt-3 text-xs text-ink-soft">{formatDate(article.publishedAt)}</p>
      </div>
    </article>
  )
}
export function ArticlesSection({ articles }) {
  return (
    <section className="section container-x" aria-labelledby="articles-h">
      <SectionHeading eyebrow="Health journal" title={<span id="articles-h">Learn about your body</span>} action={<Button to="/blog" variant="secondary">All articles <ArrowRight className="size-4" /></Button>} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {articles.slice(0, 3).map((a) => <ArticleCard key={a.id} article={a} />)}
      </div>
    </section>
  )
}

/* ---------- FAQ ---------- */
export function FaqSection({ faqs }) {
  return (
    <section className="section container-x" aria-labelledby="faq-h">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <SectionHeading eyebrow="FAQ" title={<span id="faq-h">Questions, answered</span>} intro="Can't find what you're looking for? Chat with us any time." action={<Button to="/faq" variant="secondary" className="w-fit">All FAQs</Button>} />
        <Accordion items={faqs.slice(0, 5)} />
      </div>
    </section>
  )
}

/* ---------- Newsletter ---------- */
export function Newsletter() {
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [state, setState] = useState({ loading: false, done: false, error: '' })
  const submit = async (e) => {
    e.preventDefault()
    const errs = validate({ email, consent }, { email: [rules.required('Enter your email'), rules.email()], consent: [rules.checked('Please agree to receive emails')] })
    if (Object.keys(errs).length) return setState({ loading: false, done: false, error: Object.values(errs)[0] })
    setState({ loading: true, done: false, error: '' })
    try {
      await contentService.subscribe(email)
      setState({ loading: false, done: true, error: '' })
    } catch (err) {
      setState({ loading: false, done: false, error: err.message })
    }
  }
  return (
    <section className="section container-x" aria-labelledby="nl-h">
      <div className="neo-lg relative overflow-hidden rounded-[2rem] px-6 py-12 text-center sm:px-12">
        <div className="pointer-events-none absolute -left-20 -top-20 size-64 rounded-full bg-berry-300/20 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 -right-10 size-64 rounded-full bg-leaf-300/25 blur-3xl" aria-hidden />
        <p className="eyebrow relative">Newsletter</p>
        <h2 id="nl-h" className="relative mt-2 text-3xl sm:text-4xl">Gentle reminders, useful reads</h2>
        <p className="relative mx-auto mt-3 max-w-xl text-ink-soft">New articles, product launches and member offers. No spam, unsubscribe anytime.</p>
        {state.done ? (
          <div className="relative mx-auto mt-6 max-w-md"><FormAlert type="success">Thank you for subscribing! Please check your inbox.</FormAlert></div>
        ) : (
          <form onSubmit={submit} noValidate className="relative mx-auto mt-6 max-w-md space-y-3">
            <div className="flex gap-2">
              <label htmlFor="nl-email" className="sr-only">Email address</label>
              <input id="nl-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="neo-in h-12 min-w-0 flex-1 rounded-full px-5 outline-none focus:ring-2 focus:ring-berry-400" />
              <Button type="submit" loading={state.loading}>Subscribe</Button>
            </div>
            <label className="flex items-start justify-center gap-2 text-left text-xs text-ink-soft">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-plum-700" />
              I agree to receive emails from Nutrivixa and accept the <Link to="/privacy-policy" className="underline">privacy policy</Link>.
            </label>
            {state.error && <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p>}
          </form>
        )}
      </div>
    </section>
  )
}
