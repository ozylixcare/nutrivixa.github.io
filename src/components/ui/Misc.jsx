import { useId, useState } from 'react'
import { Link } from 'react-router'
import { Star, Minus, Plus, ChevronRight, ChevronDown, Info } from 'lucide-react'
import { HEALTH_DISCLAIMER } from '@/config/brand'
import { formatMoney, cx } from '@/utils/format'
import { useReveal } from '@/hooks/useReveal'

export function Badge({ tone = 'plum', className, children }) {
  const tones = {
    plum: 'bg-plum-100 text-plum-800',
    berry: 'bg-berry-500 text-white',
    leaf: 'bg-leaf-100 text-leaf-800',
    amber: 'bg-amber-100 text-amber-900',
    red: 'bg-red-100 text-red-800',
    grey: 'bg-surface-sunken text-ink-soft',
  }
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold', tones[tone], className)}>{children}</span>
}

/** Placeholder chip for content that must be replaced before launch. */
export function PlaceholderChip({ children = 'Placeholder' }) {
  return <span className="placeholder-chip">{children}</span>
}

/** Read-only star rating. */
export function Stars({ value = 0, size = 'sm', className }) {
  const s = size === 'lg' ? 'size-5' : 'size-4'
  return (
    <span className={cx('inline-flex items-center gap-0.5', className)} role="img" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i + 1))
        return (
          <span key={i} className={cx('relative', s)}>
            <Star className={cx(s, 'text-plum-200')} fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={cx(s, 'text-amber-500')} fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        )
      })}
    </span>
  )
}

/** Accessible star picker (radio group). */
export function StarInput({ value, onChange, error }) {
  const name = useId()
  const [hover, setHover] = useState(0)
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-plum-800">Your rating <span className="text-berry-600">*</span></legend>
      <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <label key={i} className="cursor-pointer rounded-lg p-0.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-berry-500" onMouseEnter={() => setHover(i)}>
            <input type="radio" name={name} value={i} checked={value === i} onChange={() => onChange(i)} className="sr-only" />
            <span className="sr-only">{i} star{i > 1 ? 's' : ''}</span>
            <Star className={cx('size-8 transition', (hover || value) >= i ? 'text-amber-500' : 'text-plum-200')} fill="currentColor" strokeWidth={0} aria-hidden />
          </label>
        ))}
      </div>
      {error && <p className="mt-1 text-sm font-medium text-red-700" role="alert">{error}</p>}
    </fieldset>
  )
}

export function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'md', label = 'Quantity' }) {
  const btn = size === 'sm' ? 'size-8' : 'size-10'
  return (
    <div className="neo-in inline-flex items-center rounded-full p-1" role="group" aria-label={label}>
      <button type="button" className={cx('neo-sm grid place-items-center rounded-full text-plum-700 disabled:opacity-40', btn)} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Decrease quantity">
        <Minus className="size-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        value={value}
        min={min}
        max={max}
        aria-label={label}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10)
          if (!isNaN(n)) onChange(Math.max(min, Math.min(max, n)))
        }}
        className={cx('w-10 bg-transparent text-center font-bold text-plum-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none', size === 'sm' && 'text-sm')}
      />
      <button type="button" className={cx('neo-sm grid place-items-center rounded-full text-plum-700 disabled:opacity-40', btn)} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="size-4" />
      </button>
    </div>
  )
}

/** Accordion built on <details> for native keyboard and screen-reader support. */
export function Accordion({ items, className }) {
  return (
    <div className={cx('space-y-3', className)}>
      {items.map((it, i) => (
        <details key={it.id || i} className="group neo-sm rounded-2xl open:shadow-[var(--shadow-flat)]">
          <summary className="flex list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-plum-800 [&::-webkit-details-marker]:hidden">
            <span>{it.q || it.title}</span>
            <ChevronDown className="size-5 shrink-0 text-berry-600 transition group-open:rotate-180" aria-hidden />
          </summary>
          <div className="px-5 pb-5 text-ink-soft">{it.a || it.content}</div>
        </details>
      ))}
    </div>
  )
}

/** Tabs with arrow-key navigation (WAI-ARIA tabs pattern). */
export function Tabs({ tabs, className }) {
  const [active, setActive] = useState(0)
  const base = useId()
  const onKey = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const n = (active + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
      setActive(n)
      document.getElementById(`${base}-tab-${n}`)?.focus()
    }
  }
  return (
    <div className={className}>
      <div role="tablist" className="no-scrollbar neo-in flex gap-1 overflow-x-auto rounded-full p-1.5" onKeyDown={onKey}>
        {tabs.map((t, i) => (
          <button
            key={t.label}
            id={`${base}-tab-${i}`}
            role="tab"
            aria-selected={active === i}
            aria-controls={`${base}-panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={cx('shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition', active === i ? 'neo-sm text-berry-700' : 'text-ink-soft hover:text-plum-800')}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} id={`${base}-panel-${i}`} role="tabpanel" aria-labelledby={`${base}-tab-${i}`} hidden={active !== i} className="pt-6">
          {t.content}
        </div>
      ))}
    </div>
  )
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="hidden text-sm lg:block">
      <ol className="flex flex-wrap items-center gap-1 text-ink-soft">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {it.to && i < items.length - 1 ? (
              <Link to={it.to} className="hover:text-berry-700 hover:underline">{it.label}</Link>
            ) : (
              <span aria-current={i === items.length - 1 ? 'page' : undefined} className="font-medium text-plum-800">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Section heading with optional eyebrow, intro and action. Fades in on scroll. */
export function SectionHeading({ eyebrow, title, intro, action, align = 'left', as: H = 'h2' }) {
  const ref = useReveal()
  return (
    <div ref={ref} className={cx('reveal mb-4 flex flex-col gap-3 sm:mb-10 sm:gap-4', align === 'center' ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between')}>
      <div className={align === 'center' ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && <p className="eyebrow mb-2 hidden sm:block">{eyebrow}</p>}
        <H className="text-[1.4rem] leading-tight sm:text-4xl">{title}</H>
        {intro && <p className="mt-2 hidden text-sm text-ink-soft sm:mt-3 sm:block sm:text-base">{intro}</p>}
      </div>
      {action}
    </div>
  )
}

export function Price({ value, mrp, size = 'md', className }) {
  const off = mrp && mrp > value ? Math.round(((mrp - value) / mrp) * 100) : 0
  return (
    <span className={cx('inline-flex flex-wrap items-baseline gap-x-2', className)}>
      <span className={cx('font-extrabold text-plum-900', size === 'lg' ? 'text-3xl' : 'text-lg')}>{formatMoney(value)}</span>
      {off > 0 && (
        <>
          <span className="text-sm text-ink-soft line-through">
            <span className="sr-only">MRP </span>{formatMoney(mrp)}
          </span>
          <span className="text-sm font-bold text-leaf-600">{off}% off</span>
        </>
      )}
    </span>
  )
}

/** Health disclaimer required on product and education pages. */
export function HealthDisclaimer({ className }) {
  return (
    <aside className={cx('flex gap-3 rounded-2xl bg-plum-50 p-4 text-sm text-ink-soft ring-1 ring-plum-100', className)} aria-label="Health disclaimer">
      <Info className="mt-0.5 size-5 shrink-0 text-plum-600" aria-hidden />
      <p><strong className="text-plum-800">Health disclaimer: </strong>{HEALTH_DISCLAIMER}</p>
    </aside>
  )
}

/** Page header band used on inner pages. */
export function PageHeader({ eyebrow, title, intro, children }) {
  return (
    <header className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-berry-300/15 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -left-16 top-10 size-56 rounded-full bg-leaf-300/20 blur-3xl" aria-hidden />
      <div className="container-x relative py-4 sm:py-10 lg:py-14">
        {children}
        {eyebrow && <p className="eyebrow mt-4 hidden sm:block">{eyebrow}</p>}
        <h1 className="text-[1.6rem] leading-tight sm:mt-2 sm:text-4xl lg:text-5xl">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-sm text-ink-soft sm:mt-3 sm:text-lg">{intro}</p>}
      </div>
    </header>
  )
}
