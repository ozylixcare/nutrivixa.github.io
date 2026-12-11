import { useState } from 'react'
import { MessageCircle, X, Send } from 'lucide-react'
import { useSettings } from '@/context/SettingsContext'
import { LogoMark } from '@/components/ui'
import { cx } from '@/utils/format'

/**
 * Floating live-chat button on every page. The visitor picks a quick
 * question or types a message, then continues on WhatsApp with the text
 * pre-filled. The number is an editable setting (Admin > Site settings).
 * Positioned with .float-bottom so it clears the bottom bar and the
 * sticky add-to-cart bar on mobile.
 */
export function ChatWidget() {
  const { settings } = useSettings()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const number = (settings.whatsappNumber || '').replace(/\D/g, '')

  const waLink = (msg) => `https://wa.me/${number}?text=${encodeURIComponent((settings.whatsappGreeting || '') + msg)}`
  const send = (msg) => {
    if (!msg.trim() || !number) return
    window.open(waLink(msg.trim()), '_blank', 'noopener,noreferrer')
    setText('')
  }

  return (
    <div className="float-bottom fixed right-4 z-[45] flex flex-col items-end gap-3 sm:right-6">
      {open && (
        <section id="chat-panel" aria-label="Chat with Nutrivixa" className="flat shadow-[var(--shadow-glass)] w-[min(calc(100vw-2rem),340px)] animate-pop overflow-hidden rounded-3xl" style={{ background: 'rgb(251 247 250 / 0.88)' }}>
          <header className="flex items-center gap-3 bg-gradient-to-br from-plum-700 to-plum-900 px-4 py-3 text-white">
            <span className="grid size-10 place-items-center rounded-full bg-white/95"><LogoMark className="size-8" /></span>
            <div className="flex-1">
              <p className="font-display text-lg leading-tight">Nutrivixa Care</p>
              <p className="text-xs text-plum-100">We usually reply on WhatsApp</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-1.5 hover:bg-white/15"><X className="size-5" /></button>
          </header>
          <div className="space-y-3 p-4">
            <p className="w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm">
              Hi! 👋 How can we help you today? Pick a question or type your own.
            </p>
            <div className="flex flex-wrap gap-2">
              {(settings.chatQuickQuestions || []).map((q) => (
                <button key={q} type="button" onClick={() => send(q)} disabled={!number} className="rounded-full border border-plum-200 bg-white/80 px-3 py-1.5 text-left text-xs font-semibold text-plum-800 transition hover:border-berry-400 hover:text-berry-700 disabled:opacity-50">
                  {q}
                </button>
              ))}
            </div>
            {!number && (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
                WhatsApp number not set yet. Add it in Admin &gt; Site settings.
              </p>
            )}
            <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="flex gap-2">
              <label htmlFor="chat-msg" className="sr-only">Your message</label>
              <input id="chat-msg" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" className="neo-in h-11 min-w-0 flex-1 rounded-full px-4 text-sm outline-none focus:ring-2 focus:ring-berry-400" />
              <button type="submit" disabled={!number || !text.trim()} aria-label="Continue on WhatsApp" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#1f8f4e] text-white transition hover:bg-[#187a42] disabled:opacity-50">
                <Send className="size-4" />
              </button>
            </form>
            <p className="text-center text-[11px] text-ink-soft">Opens WhatsApp with your message ready to send.</p>
          </div>
        </section>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="chat-panel"
        aria-label={open ? 'Close chat' : 'Chat with us'}
        className={cx('grid size-14 place-items-center rounded-full text-white shadow-[0_10px_30px_rgb(60_0_36/0.35)] transition hover:scale-105 active:scale-95', open ? 'bg-plum-800' : 'bg-gradient-to-br from-berry-500 to-plum-700')}
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </div>
  )
}
