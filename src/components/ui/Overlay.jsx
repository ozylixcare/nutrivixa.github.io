import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cx } from '@/utils/format'

/** Locks page scroll, closes on Escape, keeps focus inside, restores focus. */
function useOverlay(open, onClose, panelRef) {
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const el = panelRef.current
    const focusables = () => el?.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])') || []
    ;(focusables()[0] || el)?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') {
        const f = [...focusables()]
        if (!f.length) return
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault()
          f[f.length - 1].focus()
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault()
          f[0].focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      prev?.focus?.()
    }
  }, [open, onClose, panelRef])
}

/** Centered dialog. */
export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  const ref = useRef(null)
  useOverlay(open, onClose, ref)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade-in bg-plum-950/40" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cx('flat shadow-[var(--shadow-glass)] relative max-h-[92dvh] w-full animate-pop overflow-y-auto rounded-t-3xl p-6 sm:rounded-3xl', size === 'lg' ? 'sm:max-w-3xl' : size === 'sm' ? 'sm:max-w-sm' : 'sm:max-w-lg')}
        style={{ background: 'rgb(251 247 250 / 0.9)' }}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl">{title}</h2>
          <button onClick={onClose} className="neo-sm grid size-9 shrink-0 place-items-center rounded-full text-plum-700" aria-label="Close dialog">
            <X className="size-4" />
          </button>
        </div>
        {children}
        {footer && <div className="mt-6 flex flex-wrap justify-end gap-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/** Side panel used for the mobile menu and filters. */
export function Drawer({ open, onClose, title, side = 'right', children, footer }) {
  const ref = useRef(null)
  useOverlay(open, onClose, ref)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 animate-fade-in bg-plum-950/35" onClick={onClose} aria-hidden />
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cx('flat shadow-[var(--shadow-glass)] absolute top-0 flex h-full w-[min(88vw,380px)] flex-col', side === 'right' ? 'right-0 rounded-l-3xl' : 'left-0 rounded-r-3xl')}
        style={{ background: 'rgb(251 247 250 / 0.86)', animation: 'fade-in .25s ease-out both' }}
      >
        <div className="flex items-center justify-between border-b border-white/60 px-5 py-4">
          <h2 className="text-xl">{title}</h2>
          <button onClick={onClose} className="neo-sm grid size-9 place-items-center rounded-full text-plum-700" aria-label="Close panel">
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="border-t border-white/60 px-5 py-4">{footer}</div>}
      </aside>
    </div>,
    document.body,
  )
}
