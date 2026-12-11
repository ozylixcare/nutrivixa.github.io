import { useState } from 'react'
import { Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react'
import { Seo, PageHeader, Breadcrumbs, Input, Textarea, Select, Button, FormAlert, PlaceholderChip } from '@/components/ui'
import { useSettings } from '@/context/SettingsContext'
import { contentService } from '@/services'
import { rules, validate } from '@/utils/validation'

export default function Contact() {
  const { settings } = useSettings()
  const [v, setV] = useState({ name: '', email: '', phone: '', topic: '', orderNumber: '', message: '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ loading: false, error: '', done: false })
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    const errs = validate(v, { name: [rules.required('Enter your name')], email: [rules.required('Enter your email'), rules.email()], phone: [rules.phone()], topic: [rules.required('Choose a topic')], message: [rules.required('Write your message'), rules.minLength(10, 'Please write a little more')] })
    setErrors(errs)
    if (Object.keys(errs).length) return
    setState({ loading: true, error: '', done: false })
    try {
      await contentService.contact(v)
      setState({ loading: false, error: '', done: true })
    } catch (err) {
      setState({ loading: false, error: err.message, done: false })
    }
  }
  const number = (settings.whatsappNumber || '').replace(/\D/g, '')
  const Item = ({ icon: I, label, value }) => (
    <li className="neo-sm flex gap-4 rounded-2xl p-4">
      <I className="mt-0.5 size-5 shrink-0 text-berry-600" aria-hidden />
      <div><p className="text-sm font-bold text-plum-900">{label}</p><p className="text-sm text-ink-soft">{value} {value?.includes('[') && <PlaceholderChip />}</p></div>
    </li>
  )
  return (
    <>
      <Seo title="Contact us" description="Questions about an order or a product? Contact the Nutrivixa care team by message, email or WhatsApp." />
      <PageHeader title="Contact us" intro="We're here to help with orders, products and anything else.">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />
      </PageHeader>
      <div className="container-x grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          <ul className="space-y-3">
            <Item icon={Mail} label="Email" value={settings.supportEmail} />
            <Item icon={Phone} label="Phone" value={settings.supportPhone} />
            <Item icon={MapPin} label="Address" value={settings.address} />
            <Item icon={Clock} label="Hours" value={settings.businessHours} />
          </ul>
          {number && <Button href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer" variant="leaf" className="w-full"><MessageCircle className="size-5" /> Chat on WhatsApp</Button>}
          <p className="text-xs text-ink-soft">For medical questions, please speak to your doctor. Our team can help with product and order questions only.</p>
        </div>
        <section className="flat rounded-3xl p-6 sm:p-8" aria-labelledby="cf-h">
          <h2 id="cf-h" className="text-2xl">Send us a message</h2>
          {state.done ? (
            <div className="mt-6"><FormAlert type="success">Thank you, {v.name.split(' ')[0]}! We have received your message and will reply by email. (Phase 1 demo: messages are stored in this browser only.)</FormAlert></div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
              <Input label="Name" required autoComplete="name" value={v.name} onChange={set('name')} error={errors.name} />
              <Input label="Email" type="email" required autoComplete="email" value={v.email} onChange={set('email')} error={errors.email} />
              <Input label="Mobile (optional)" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} error={errors.phone} />
              <Select label="Topic" required value={v.topic} onChange={set('topic')} error={errors.topic} placeholder="Choose a topic" options={['Order or delivery', 'Product question', 'Returns and refunds', 'Wholesale or partnership', 'Other']} />
              <Input label="Order number (optional)" className="sm:col-span-2" value={v.orderNumber} onChange={set('orderNumber')} />
              <Textarea label="Message" required className="sm:col-span-2" rows={5} value={v.message} onChange={set('message')} error={errors.message} />
              <div className="sm:col-span-2"><FormAlert>{state.error}</FormAlert></div>
              <div className="sm:col-span-2"><Button type="submit" loading={state.loading}>Send message</Button></div>
            </form>
          )}
        </section>
      </div>
    </>
  )
}
