import { AlertTriangle, RefreshCw, PackageOpen } from 'lucide-react'
import { Button } from './Button'
import { LogoMark } from './Logo'
import { cx } from '@/utils/format'

/** Branded full-area loader using the logo mark. */
export function PageLoader({ label = 'Loading', className }) {
  return (
    <div role="status" aria-live="polite" className={cx('flex min-h-[50vh] flex-col items-center justify-center gap-4', className)}>
      <div className="neo-lg relative grid size-24 place-items-center rounded-full">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-berry-500 [animation-duration:1.4s]" aria-hidden />
        <LogoMark className="size-14 motion-safe:animate-pulse" />
      </div>
      <span className="text-sm font-medium text-ink-soft">{label}…</span>
    </div>
  )
}

export function Spinner({ className }) {
  return <span role="status" aria-label="Loading" className={cx('inline-block size-5 animate-spin rounded-full border-2 border-plum-200 border-t-plum-700', className)} />
}

/** Grey shimmer block for skeleton loading states. */
export function Skeleton({ className }) {
  return <div aria-hidden className={cx('animate-pulse rounded-2xl bg-plum-100/70', className)} />
}

export function EmptyState({ icon: Icon = PackageOpen, title, children, action, as: H = 'h2' }) {
  return (
    <div className="neo mx-auto flex max-w-lg flex-col items-center rounded-3xl px-6 py-12 text-center">
      <div className="neo-in mb-5 grid size-20 place-items-center rounded-full text-berry-600">
        <Icon className="size-9" aria-hidden />
      </div>
      <H className="text-2xl">{title}</H>
      {children && <div className="mt-2 text-ink-soft">{children}</div>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <div role="alert" className="neo mx-auto flex max-w-lg flex-col items-center rounded-3xl px-6 py-12 text-center">
      <div className="neo-in mb-5 grid size-20 place-items-center rounded-full text-red-700">
        <AlertTriangle className="size-9" aria-hidden />
      </div>
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 text-ink-soft">{error?.message || 'Please try again in a moment.'}</p>
      {onRetry && (
        <Button className="mt-6" variant="secondary" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden /> Try again
        </Button>
      )}
    </div>
  )
}
