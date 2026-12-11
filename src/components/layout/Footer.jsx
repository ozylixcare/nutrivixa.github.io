import { Link } from 'react-router'
import { Mail, Phone, MapPin } from 'lucide-react'
import { Logo } from '@/components/ui'
import { useSettings } from '@/context/SettingsContext'
import { BRAND } from '@/config/brand'
import { FOOTER_NAV } from './nav'

/** Clean, minimal footer. Extra bottom padding clears the mobile bottom bar. */
export function Footer() {
  const { settings } = useSettings()
  const social = Object.entries(settings.social || {}).filter(([, url]) => url)
  return (
    <footer className="mt-20 bg-aubergine pb-[calc(var(--bottom-nav-h)+24px)] text-plum-100 lg:pb-0">
      <div className="container-x">
        <div className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <span className="inline-block rounded-2xl bg-white px-4 py-3"><Logo className="h-12 sm:h-14" /></span>
            <p className="mt-6 max-w-xs font-display text-2xl leading-snug text-white">{BRAND.tagline}.</p>
            <ul className="mt-6 space-y-2.5 text-sm text-plum-100/90">
              <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-berry-300" aria-hidden />{settings.supportEmail}</li>
              <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-berry-300" aria-hidden />{settings.supportPhone}</li>
              <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-berry-300" aria-hidden />{settings.address}</li>
            </ul>
            {social.length > 0 && (
              <ul className="mt-5 flex gap-2">
                {social.map(([name, url]) => (
                  <li key={name}><a href={url} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full px-3 py-1.5 text-xs font-semibold capitalize text-white ring-1 ring-white/25 hover:bg-white/10">{name}</a></li>
                ))}
              </ul>
            )}
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_NAV.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <h2 className="mb-4 font-sans text-sm font-semibold text-white">{g.title}</h2>
                <ul className="space-y-2 text-sm">
                  {g.links.map((l) => (
                    <li key={l.to}><Link to={l.to} className="text-plum-100/80 transition hover:text-white">{l.label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs text-plum-100/70 sm:flex-row sm:justify-between sm:gap-8">
          <p>© {new Date().getFullYear()} {BRAND.name}. {BRAND.legalName}.</p>
          <p>Our products are dietary supplements and are not intended to diagnose, treat, cure or prevent any disease.</p>
        </div>
      </div>
    </footer>
  )
}
