import { Check, Circle } from 'lucide-react'
import { formatDateTime, cx } from '@/utils/format'

export const ORDER_STEPS = [
  { key: 'placed', label: 'Order placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'out_for_delivery', label: 'Out for delivery' },
  { key: 'delivered', label: 'Delivered' },
]
export const STATUS_LABEL = Object.fromEntries([...ORDER_STEPS.map((s) => [s.key, s.label]), ['cancelled', 'Cancelled'], ['requested', 'Requested'], ['approved', 'Approved'], ['picked_up', 'Picked up'], ['refunded', 'Refunded'], ['rejected', 'Rejected'], ['closed', 'Closed']])
export const RETURN_STEPS = [
  { key: 'requested', label: 'Requested' },
  { key: 'approved', label: 'Approved' },
  { key: 'picked_up', label: 'Picked up' },
  { key: 'refunded', label: 'Refunded' },
]

/** Vertical status timeline used for order tracking and returns. */
export function Timeline({ steps = ORDER_STEPS, history = [], status }) {
  const reached = Object.fromEntries(history.map((h) => [h.status, h.at]))
  const currentIdx = steps.findIndex((s) => s.key === status)
  return (
    <ol className="relative space-y-0" aria-label="Status timeline">
      {steps.map((s, i) => {
        const done = i <= currentIdx
        const current = i === currentIdx
        return (
          <li key={s.key} className="relative flex gap-4 pb-6 last:pb-0">
            {i < steps.length - 1 && <span className={cx('absolute left-[15px] top-8 h-[calc(100%-24px)] w-0.5', i < currentIdx ? 'bg-leaf-500' : 'bg-plum-100')} aria-hidden />}
            <span className={cx('relative z-10 grid size-8 shrink-0 place-items-center rounded-full', done ? 'bg-leaf-600 text-white' : 'neo-in text-plum-300', current && 'ring-4 ring-leaf-200')}>
              {done ? <Check className="size-4" /> : <Circle className="size-3" />}
            </span>
            <div className="pt-1">
              <p className={cx('text-sm font-bold', done ? 'text-plum-900' : 'text-ink-soft')}>
                {s.label} {current && <span className="sr-only">(current status)</span>}
              </p>
              {reached[s.key] && <p className="text-xs text-ink-soft">{formatDateTime(reached[s.key])}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function StatusBadge({ status }) {
  const tone = { delivered: 'bg-leaf-100 text-leaf-800', refunded: 'bg-leaf-100 text-leaf-800', cancelled: 'bg-red-100 text-red-800', rejected: 'bg-red-100 text-red-800' }[status] || 'bg-plum-100 text-plum-800'
  return <span className={cx('inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold', tone)}>{STATUS_LABEL[status] || status}</span>
}
