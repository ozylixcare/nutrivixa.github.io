import { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

/** Lightweight toasts in a polite live region (announced to screen readers). */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const toast = useCallback(
    (message, { type = 'success', action } = {}) => {
      const id = Math.random().toString(36).slice(2)
      setToasts((t) => [...t.slice(-2), { id, message, type, action }])
      setTimeout(() => dismiss(id), 4200)
    },
    [dismiss],
  )
  const Icon = { success: CheckCircle2, error: AlertCircle, info: Info }
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[calc(var(--header-h)+8px)] z-[70] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => {
          const I = Icon[t.type] || Info
          return (
            <div key={t.id} role="status" className="flat shadow-[var(--shadow-glass)] pointer-events-auto flex w-full max-w-sm animate-pop items-center gap-3 rounded-2xl px-4 py-3 text-sm text-ink">
              <I className={t.type === 'error' ? 'size-5 shrink-0 text-red-600' : 'size-5 shrink-0 text-leaf-600'} aria-hidden />
              <span className="flex-1">{t.message}</span>
              {t.action}
              <button onClick={() => dismiss(t.id)} className="rounded-full p-1 text-ink-soft hover:bg-white/60" aria-label="Dismiss notification">
                <X className="size-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
