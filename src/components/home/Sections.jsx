import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, Check, ListChecks, BadgePercent, BookOpenCheck, Truck, Quote } from 'lucide-react'
import { Button, ImageSlot, Price, Accordion, PlaceholderChip, Tabs, FormAlert, Stars } from '@/components/ui'
import { concernIcon } from '@/components/ui/concernIcons'
import { ProductGrid } from '@/components/product/ProductCard'
import { useTilt, useScrollProgress } from '@/hooks/useMotion'
import { contentService } from '@/services'
import { rules, validate } from '@/utils/validation'
import { formatDate, formatMoney } from '@/utils/format'

const textLink = 'text-[15px] font-semibold text-aubergine underline decoration-berry-400/50 decoration-2 underline-offset-[6px] transition hover:decoration-berry-500'

/** Quiet, left-aligned section heading. The kicker is optional and sentence case. */
function Heading({ kicker, title, intro, action, id, light }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:mb-14 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {kicker && <p className={light ? 'eyebrow text-berry-300' : 'eyebrow'}>{kicker}</p>}
        <h2 id={id} className={`display-lg mt-2 ${light ? 'text-white' : ''}`}>{title}</h2>
        {intro && <p className={`mt-4 max-w-xl text-lg leading-relaxed ${light ? 'text-plum-100' : 'text-ink-soft'}`}>{intro}</p>}
      </div>
      {action}
    </div>
  )
}

/* ---------- Shop by concern: an index of concerns ---------- */
export function ShopByConcern({ concerns }) {
  return (
    <section className="section container-x" aria-labelledby="concern-h">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+40px)] lg:self-start">
          <Heading id="concern-h" kicker="Shop by concern" title="Start with what matters to you" intro="Each collection brings together the products made for that part of your routine." />
        </div>
        <ul className="border-t border-line">
          {concerns.map((c) => {
            const Icon = concernIcon(c.icon)
            return (
              <li key={c.id} className="scroll-rise border-b border-line">
                <Link to={`/shop?concern=${c.slug}`} className="group flex items-center gap-4 py-5 sm:gap-8 sm:py-7">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mist text-berry-600 transition duration-500 group-hover:rotate-[-8deg] group-hover:bg-aubergine group-hover:text-white">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[1.6rem] leading-tight text-aubergine transition-transform duration-500 group-hover:translate-x-1 sm:text-[2rem]">{c.name}</span>
                    <span className="mt-1 block text-sm text-ink-soft">{c.short}</span>
                  </span>
                  <ArrowUpRight className="size-6 shrink-0 text-plum-300 transition duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-berry-600" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ---------- Product spotlight on a sage band ---------- */
export function ProductSpotlight({ product }) {
  const tilt = useTilt(7)
  if (!product) return null
  return (
    <section className="bg-sage-mist" aria-labelledby="spot-h">
      <div className="container-x grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20">
        <div ref={tilt} className="tilt mx-auto w-full max-w-md">
          <div className="arch overflow-hidden bg-white shadow-[0_40px_80px_-30px_rgb(62_94_44/0.45)]">
            <ImageSlot image={product.images?.[0]} ratio="portrait" rounded="rounded-none" label="Product image — add in admin" />
          </div>
        </div>
        <div>
          <p className="eyebrow text-leaf-700">In the spotlight</p>
          <h2 id="spot-h" className="display-lg mt-2">{product.name}</h2>
          {product.isSample && <div className="mt-3"><PlaceholderChip>Sample product</PlaceholderChip></div>}
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">{product.short}</p>
          <ul className="mt-6 space-y-2.5">
            {product.benefits.slice(0, 3).map((b) => (
              <li key={b} className="flex gap-3 text-[15px] text-ink"><Check className="mt-0.5 size-5 shrink-0 text-leaf-600" aria-hidden />{b}</li>
            ))}
          </ul>
          <dl className="mt-8 grid max-w-md grid-cols-3 divide-x divide-leaf-200 border-y border-leaf-200">
            {product.tiers.map((t) => (
              <div key={t.minQty} className="px-3 py-4 first:pl-0">
                <dt className="text-xs font-semibold text-leaf-700">{t.label}</dt>
                <dd className="mt-1 font-display text-2xl text-aubergine">{formatMoney(product.price * (1 - t.discountPct / 100))}</dd>
                <dd className="text-xs text-ink-soft">{t.discountPct ? `each, save ${t.discountPct}%` : 'each'}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Price value={product.price} mrp={product.mrp} size="lg" />
            <Button to={`/product/${product.slug}`} size="lg">View product</Button>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Product portfolio ---------- */
export function ProductPortfolio({ products, loading }) {
  const pick = (fn) => products.filter(fn).slice(0, 8)
  const tabs = [
    { label: 'Bestsellers', content: <ProductGrid shelf products={pick((p) => p.bestseller)} loading={loading} count={4} /> },
    { label: 'New arrivals', content: <ProductGrid shelf products={pick((p) => p.isNew)} loading={loading} count={4} /> },
    { label: 'All products', content: <ProductGrid shelf products={products.slice(0, 8)} loading={loading} count={8} /> },
  ]
  return (
    <section className="section container-x" aria-labelledby="portfolio-h">
      <Heading id="portfolio-h" kicker="The range" title="Supplements, drink mixes and teas" action={<Link to="/shop" className={textLink}>Shop all products</Link>} />
      <Tabs tabs={tabs} />
    </section>
  )
}

/* ---------- Benefits: four quiet columns ---------- */
const BENEFITS = [
  { icon: ListChecks, title: 'Clear labels', text: 'Every ingredient is listed with its amount and why it is there.' },
  { icon: BadgePercent, title: 'Volume savings', text: 'Buy 2 or 3+ of a product and the saving applies automatically.' },
  { icon: BookOpenCheck, title: 'Learn as you go', text: 'Plain-language reading on PCOS, cycles and hormones.' },
  { icon: Truck, title: 'Doorstep delivery', text: 'Track every order from your account. [Delivery areas to be confirmed]' },
]
export function Benefits() {
  return (
    <section className="container-x" aria-label="Benefits">
      <ul className="grid gap-y-8 border-y border-line py-10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line">
        {BENEFITS.map((b) => (
          <li key={b.title} className="lg:px-8 lg:first:pl-0 lg:last:pr-0">
            <b.icon className="size-6 text-berry-600" strokeWidth={1.5} aria-hidden />
            <h3 className="mt-4 font-sans text-base font-semibold text-aubergine">{b.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{b.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- How it works: a real sequence, with a scroll-linked line ---------- */
const STEPS = [
  { title: 'Choose your focus', text: 'Shop by concern or browse the full range. Every product page explains who it is for.' },
  { title: 'Check with your doctor', text: 'Share the ingredient list with your doctor, especially if you take medication.' },
  { title: 'Build a steady routine', text: 'Take it consistently, alongside balanced meals, movement and rest.' },
]
export function HowItWorks() {
  const ref = useScrollProgress()
  return (
    <section ref={ref} className="bg-aubergine text-white" aria-labelledby="how-h">
      <div className="container-x py-20 sm:py-28">
        <Heading id="how-h" light kicker="How it works" title="Three steps to a routine that lasts" />
        <div className="relative">
          <div className="absolute left-0 right-0 top-6 hidden h-px bg-white/15 md:block" aria-hidden>
            <div className="h-full origin-left bg-gradient-to-r from-berry-400 to-leaf-300" style={{ transform: 'scaleX(clamp(0, calc((var(--p, 1) - 0.2) * 2.4), 1))' }} />
          </div>
          <ol className="grid gap-10 md:grid-cols-3 md:gap-12">
            {STEPS.map((s, i) => (
              <li key={s.title} className="scroll-rise relative">
                <span className="relative z-10 grid size-12 place-items-center rounded-full border border-white/25 bg-aubergine font-display text-xl text-white">{i + 1}</span>
                <h3 className="mt-6 text-2xl text-white">{s.title}</h3>
                <p className="mt-2 max-w-xs leading-relaxed text-plum-100">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ---------- Key ingredients: a horizontal shelf ---------- */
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
    <section className="section" aria-labelledby="ingr-h">
      <div className="container-x">
        <Heading id="ingr-h" kicker="Key ingredients" title="What goes into our formulas" intro="Exact amounts are listed on every product page." />
      </div>
      <ul className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pb-4 sm:px-6 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]" aria-label="Ingredients">
        {INGREDIENTS.map((ing) => (
          <li key={ing.name} className="w-[72vw] max-w-[300px] shrink-0 snap-start">
            <ImageSlot image={{ src: '', alt: `${ing.name} ingredient image` }} ratio="portrait" rounded="rounded-[1.75rem]" label={false} />
            <h3 className="mt-5 text-2xl">{ing.name}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{ing.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Why Nutrivixa ---------- */
export function WhyNutrivixa() {
  const points = [
    { title: 'Designed for women', text: "Our range focuses on the phases and needs of women's health." },
    { title: 'Transparent labels', text: 'We publish what is inside, how much, and why.' },
    { title: 'Quality and manufacturing', text: '[Manufacturing and quality details to be provided by Nutrivixa]', placeholder: true },
    { title: 'Certifications', text: '[Only certifications Nutrivixa actually holds will be listed here]', placeholder: true },
  ]
  const ref = useScrollProgress()
  return (
    <section ref={ref} className="section container-x" aria-labelledby="why-h">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-[2rem]">
          <div style={{ transform: 'translateY(calc((var(--p, 0.5) - 0.5) * -50px)) scale(1.08)' }}>
            <ImageSlot image={{ src: '', alt: 'Lifestyle image — to be added' }} ratio="portrait" rounded="rounded-none" label="Lifestyle image — add in admin" />
          </div>
        </div>
        <div>
          <Heading id="why-h" kicker="Why Nutrivixa" title="Care you can read on the label" />
          <dl className="border-t border-line">
            {points.map((p) => (
              <div key={p.title} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[200px_1fr] sm:gap-6">
                <dt className="font-semibold text-aubergine">{p.title}</dt>
                <dd className="text-ink-soft">{p.text} {p.placeholder && <PlaceholderChip />}</dd>
              </div>
            ))}
          </dl>
          <Link to="/about" className={`mt-8 inline-block ${textLink}`}>Read our story</Link>
        </div>
      </div>
    </section>
  )
}

/* ---------- Reviews (placeholders until real reviews exist) ---------- */
export function ReviewsSection({ reviews }) {
  return (
    <section className="section container-x" aria-labelledby="reviews-h">
      <Heading id="reviews-h" kicker="Reviews" title="What customers say" intro="Verified customer reviews will appear here after launch. These placeholders show the layout." />
      <div className="no-scrollbar -mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {reviews.slice(0, 3).map((r) => (
          <figure key={r.id} className="w-[82%] shrink-0 snap-start rounded-[1.75rem] bg-mist p-7 sm:w-auto">
            <Quote className="size-7 text-berry-400" aria-hidden />
            <blockquote className="mt-4 font-display text-xl leading-snug text-aubergine">{r.body}</blockquote>
            <figcaption className="mt-6 flex flex-wrap items-center gap-3 text-sm text-ink-soft"><Stars value={r.rating} /> {r.author} <PlaceholderChip>Placeholder</PlaceholderChip></figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

/* ---------- Articles ---------- */
export function ArticleCard({ article }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="overflow-hidden rounded-[1.5rem]">
        <div className="transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.04]">
          <ImageSlot image={article.image} ratio="card" rounded="rounded-none" label={false} />
        </div>
      </div>
      <p className="mt-5 text-sm text-ink-soft"><span className="font-semibold capitalize text-berry-700">{article.category.replace('-', ' ')}</span>, {article.readMins} min read</p>
      <h3 className="mt-2 text-2xl leading-snug">
        <Link to={`/blog/${article.slug}`} className="decoration-berry-400/60 decoration-2 underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline">{article.title}</Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-ink-soft">{article.excerpt}</p>
      <p className="mt-auto pt-4 text-xs text-ink-soft">{formatDate(article.publishedAt)}</p>
    </article>
  )
}
export function ArticlesSection({ articles }) {
  return (
    <section className="section container-x" aria-labelledby="articles-h">
      <Heading id="articles-h" kicker="Health journal" title="Understand your body better" action={<Link to="/blog" className={textLink}>All articles</Link>} />
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {articles.slice(0, 3).map((a) => <div key={a.id} className="scroll-rise"><ArticleCard article={a} /></div>)}
      </div>
    </section>
  )
}

/* ---------- FAQ ---------- */
export function FaqSection({ faqs }) {
  return (
    <section className="section container-x" aria-labelledby="faq-h">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <Heading id="faq-h" kicker="FAQ" title="Questions, answered" intro="Can't find what you need? Chat with us any time." />
          <Button to="/faq" variant="outline">See all questions</Button>
        </div>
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
    <section className="container-x py-10" aria-labelledby="nl-h">
      <div className="grid items-center gap-8 rounded-[2rem] bg-mist px-6 py-12 sm:px-12 lg:grid-cols-2 lg:gap-16 lg:py-16">
        <div>
          <h2 id="nl-h" className="display-lg">Notes for every phase</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-soft">New articles, launches and member offers, about twice a month. Unsubscribe anytime.</p>
        </div>
        {state.done ? (
          <FormAlert type="success">Thank you for subscribing. Please check your inbox.</FormAlert>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="nl-email" className="sr-only">Email address</label>
              <input id="nl-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-13 min-w-0 flex-1 rounded-full border border-plum-200 bg-white px-6 outline-none transition focus:border-berry-500 focus:ring-4 focus:ring-berry-300/30" />
              <Button type="submit" size="lg" loading={state.loading}>Subscribe</Button>
            </div>
            <label className="flex items-start gap-2 text-sm text-ink-soft">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-plum-700" />
              <span>I agree to receive emails from Nutrivixa and accept the <Link to="/privacy-policy" className="underline">privacy policy</Link>.</span>
            </label>
            {state.error && <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p>}
          </form>
        )}
      </div>
    </section>
  )
}
