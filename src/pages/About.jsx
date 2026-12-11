import { Target, Eye, HeartHandshake, MapPin, FlaskConical, Sprout, Factory, ShieldCheck } from 'lucide-react'
import { Seo, PageHeader, Breadcrumbs, ImageSlot, PlaceholderChip, PageLoader, ErrorState, SectionHeading } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { contentService } from '@/services'
import { useSettings } from '@/context/SettingsContext'

const PROCESS_ICONS = [FlaskConical, Sprout, Factory, ShieldCheck]
const isPlaceholder = (s) => typeof s === 'string' && s.includes('[')

/** Shows text, with a placeholder chip when it still contains [brackets]. */
const Text = ({ children }) => <>{children} {isPlaceholder(children) && <PlaceholderChip />}</>

export default function About() {
  const { data, loading, error, reload } = useAsync(() => contentService.page('about'), [])
  const { settings } = useSettings()
  if (loading) return <PageLoader />
  if (error) return <div className="container-x py-16"><ErrorState error={error} onRetry={reload} /></div>
  const a = data
  return (
    <>
      <Seo title="About us" description="The story, mission and values behind Nutrivixa, a women's health brand focused on hormonal health and everyday wellness." />
      <PageHeader eyebrow="About Nutrivixa" title="Our story" intro="Why we started, what we stand for and how our products are made.">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About us' }]} />
      </PageHeader>

      <section className="container-x grid items-center gap-10 lg:grid-cols-2">
        <ImageSlot image={{ src: '', alt: 'Founder or team photo — to be added' }} ratio="landscape" label="Team photo — add in admin" />
        <div className="flat rounded-3xl p-6 sm:p-8">
          <h2 className="text-3xl">Brand story</h2>
          <p className="mt-4 text-ink-soft"><Text>{a.story}</Text></p>
        </div>
      </section>

      <section className="section container-x grid gap-6 md:grid-cols-2">
        <div className="flat rounded-3xl p-6 sm:p-8"><Eye className="size-8 text-berry-600" aria-hidden /><h2 className="mt-4 text-2xl">Vision</h2><p className="mt-2 text-ink-soft"><Text>{a.vision}</Text></p></div>
        <div className="flat rounded-3xl p-6 sm:p-8"><Target className="size-8 text-leaf-600" aria-hidden /><h2 className="mt-4 text-2xl">Mission</h2><p className="mt-2 text-ink-soft"><Text>{a.mission}</Text></p></div>
      </section>

      <section className="section container-x">
        <SectionHeading eyebrow="Values" title="What guides us" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {a.values.map((v) => (
            <div key={v.title} className="flat rounded-3xl p-6"><HeartHandshake className="size-7 text-berry-600" aria-hidden /><h3 className="mt-3 text-xl">{v.title}</h3><p className="mt-2 text-sm text-ink-soft"><Text>{v.text}</Text></p></div>
          ))}
        </div>
      </section>

      <section className="section container-x">
        <SectionHeading eyebrow="Manufacturing" title="How our products are made" />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {a.process.map((p, i) => {
            const I = PROCESS_ICONS[i % PROCESS_ICONS.length]
            return (
              <li key={p.title} className="flat relative rounded-3xl p-6">
                <span className="absolute right-5 top-5 font-display text-4xl font-bold text-plum-100" aria-hidden>{i + 1}</span>
                <I className="size-7 text-leaf-600" aria-hidden /><h3 className="mt-3 text-xl">{p.title}</h3><p className="mt-2 text-sm text-ink-soft"><Text>{p.text}</Text></p>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="section container-x grid gap-6 lg:grid-cols-2">
        <div className="flat rounded-3xl p-6 sm:p-8">
          <h2 className="text-2xl">Quality standards</h2>
          <p className="mt-3 text-ink-soft"><Text>{a.quality}</Text></p>
          <h3 className="mt-8 text-xl">Certifications</h3>
          <ul className="mt-4 grid grid-cols-3 gap-3">
            {a.certifications.map((c) => (
              <li key={c.name}><ImageSlot image={c.image} ratio="portrait" rounded="rounded-2xl" label={false} /><p className="mt-2 text-xs text-ink-soft">{c.name}</p></li>
            ))}
          </ul>
        </div>
        <div className="flat rounded-3xl p-6 sm:p-8">
          <h2 className="text-2xl">Company details</h2>
          <dl className="mt-4 divide-y divide-line text-sm">
            {a.company.map((c) => (
              <div key={c.label} className="flex justify-between gap-4 py-3"><dt className="font-semibold text-plum-800">{c.label}</dt><dd className="text-right text-ink-soft"><Text>{c.value}</Text></dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section container-x" aria-labelledby="loc-h">
        <h2 id="loc-h" className="mb-6 text-3xl">Find us</h2>
        <div className="flat grid gap-6 overflow-hidden rounded-3xl p-3 lg:grid-cols-[1fr_2fr]">
          <div className="p-5">
            <MapPin className="size-7 text-berry-600" aria-hidden />
            <p className="mt-3 text-ink-soft"><Text>{settings.address}</Text></p>
            <p className="mt-2 text-sm text-ink-soft"><Text>{settings.businessHours}</Text></p>
          </div>
          {/^https:\/\/(www\.)?google\.com\/maps\/embed/.test(settings.mapEmbedUrl || '') ? (
            <iframe title="Map showing Nutrivixa's location" src={settings.mapEmbedUrl} className="aspect-[16/9] w-full rounded-2xl border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          ) : (
            <div className="neo-in grid aspect-[16/9] place-items-center rounded-2xl p-6 text-center text-sm text-ink-soft">
              <div><MapPin className="mx-auto size-10 text-plum-300" aria-hidden /><p className="mt-2">Map will appear here once the address is added.<br />Add a Google Maps embed URL in Admin &gt; Site settings.</p></div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
