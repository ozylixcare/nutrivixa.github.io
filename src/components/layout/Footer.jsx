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
    <footer className="mt-10 pb-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+16px)] lg:mt-16 lg:pb-0">
      {/* Phones and tablets: a short app-style footer. The full menu lives under Menu in the tab bar. */}
      <div className="container-x lg:hidden">
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-4 gap-y-2 border-t border-line pt-6 text-xs font-semibold text-plum-700">
          {[['/about', 'About'], ['/faq', 'FAQ'], ['/contact', 'Contact'], ['/shipping-returns', 'Shipping & returns'], ['/privacy-policy', 'Privacy'], ['/terms', 'Terms']].map(([to, label]) => (
            <Link key={to} to={to} className="hover:text-berry-700">{label}</Link>
          ))}
        </nav>
        <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-soft">Our products are dietary supplements and are not intended to diagnose, treat, cure or prevent any disease.</p>
        <p className="mt-2 text-center text-[11px] text-ink-soft">© {new Date().getFullYear()} {BRAND.name}</p>
      </div>
      <div className="container-x hidden lg:block">
        <div className="flat grid gap-10 rounded-[2rem] px-6 py-10 sm:px-10 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Logo className="h-14 sm:h-16" />
            <p className="mt-4 max-w-xs text-sm text-ink-soft">{BRAND.tagline}.</p>
            <ul className="mt-5 space-y-2 text-sm text-ink-soft">
              <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-plum-500" aria-hidden />{settings.supportEmail}</li>
              <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-plum-500" aria-hidden />{settings.supportPhone}</li>
              <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-plum-500" aria-hidden />{settings.address}</li>
            </ul>
            {social.length > 0 && (
              <ul className="mt-5 flex gap-2">
                {social.map(([name, url]) => (
                  <li key={name}><a href={url} target="_blank" rel="noopener noreferrer" className="neo-sm inline-block rounded-full px-3 py-1.5 text-xs font-semibold capitalize text-plum-700">{name}</a></li>
                ))}
              </ul>
            )}
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_NAV.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <h2 className="mb-3 font-sans text-sm font-bold uppercase tracking-wider text-plum-800">{g.title}</h2>
                <ul className="space-y-2 text-sm">
                  {g.links.map((l) => (
                    <li key={l.to}><Link to={l.to} className="text-ink-soft hover:text-berry-700">{l.label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 py-6 text-xs text-ink-soft sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {BRAND.name}. {BRAND.legalName}.</p>
          <p>Our products are dietary supplements and are not intended to diagnose, treat, cure or prevent any disease.</p>
        </div>
      </div>
    </footer>
  )
}
