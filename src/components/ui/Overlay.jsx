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

/** Centered glass dialog. */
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
        className={cx('glass relative max-h-[92dvh] w-full animate-pop overflow-y-auto rounded-t-3xl p-6 sm:rounded-3xl', size === 'lg' ? 'sm:max-w-3xl' : size === 'sm' ? 'sm:max-w-sm' : 'sm:max-w-lg')}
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

/** Side panel (glass) used for the mobile menu and filters. */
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
        className={cx('glass absolute flex flex-col', side === 'bottom' ? 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-[1.75rem]' : 'top-0 h-full w-[min(88vw,380px)]', side === 'right' && 'right-0 rounded-l-3xl', side === 'left' && 'left-0 rounded-r-3xl')}
        style={{ background: 'rgb(255 255 255 / 0.9)', animation: side === 'bottom' ? 'sheet-up .32s cubic-bezier(.2,.8,.2,1) both' : 'fade-in .25s ease-out both' }}
      >
        {side === 'bottom' && <span className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-plum-200" aria-hidden />}
        <div className="flex items-center justify-between border-b border-line/70 px-5 py-4">
          <h2 className="text-xl">{title}</h2>
          <button onClick={onClose} className="neo-sm grid size-9 place-items-center rounded-full text-plum-700" aria-label="Close panel">
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="border-t border-line/70 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </aside>
    </div>,
    document.body,
  )
}
