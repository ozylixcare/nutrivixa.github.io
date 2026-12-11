import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Lock, ShoppingBag, ChevronRight } from 'lucide-react'
import { Seo, PageHeader, Breadcrumbs, Button, Input, RadioCard, Checkbox, FormAlert, EmptyState, PageLoader, ImageSlot } from '@/components/ui'
import { AddressFields, validateAddress, emptyAddress, formatAddress } from '@/components/account/AddressForm'
import { OrderSummary } from './Cart'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { accountService, orderService } from '@/services'
import { rules, validate } from '@/utils/validation'
import { formatMoney, cx } from '@/utils/format'

function Step({ n, title, children, done }) {
  return (
    <section className="flat rounded-3xl p-5 sm:p-6" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="mb-5 flex items-center gap-3 text-xl sm:text-2xl">
        <span className={cx('grid size-9 shrink-0 place-items-center rounded-full font-sans text-sm font-bold', done ? 'bg-leaf-600 text-white' : 'neo-in text-plum-800')}>{n}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function Checkout() {
  const cart = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [contact, setContact] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' })
  const [saved, setSaved] = useState([])
  const [addressId, setAddressId] = useState('new')
  const [address, setAddress] = useState(emptyAddress)
  const [saveAddress, setSaveAddress] = useState(true)
  const [options, setOptions] = useState({ deliveryMethods: [], paymentMethods: [] })
  const [deliveryId, setDeliveryId] = useState('standard')
  const [paymentId, setPaymentId] = useState('upi')
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState({})
  const [quote, setQuote] = useState(null)
  const [state, setState] = useState({ placing: false, error: '' })

  useEffect(() => {
    orderService.checkoutOptions().then(setOptions).catch(() => {})
  }, [])
  useEffect(() => {
    if (user) {
      setContact((c) => ({ name: c.name || user.name, email: c.email || user.email, phone: c.phone || user.phone || '' }))
      accountService.addresses().then((list) => {
        setSaved(list)
        const def = list.find((a) => a.isDefault) || list[0]
        if (def) setAddressId(def.id)
      }).catch(() => {})
    }
  }, [user])

  const items = cart.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty }))
  const itemsKey = JSON.stringify(items)
  // Server-side pricing is the source of truth for the total.
  useEffect(() => {
    if (!items.length) return
    orderService.quote({ items, couponCode: cart.coupon?.code, deliveryMethodId: deliveryId }).then(setQuote).catch((e) => setState((s) => ({ ...s, error: e.message })))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, cart.coupon?.code, deliveryId])

  if (cart.loading) return <PageLoader label="Preparing checkout" />
  if (!cart.lines.length)
    return (
      <div className="container-x py-16">
        <Seo title="Checkout" noindex />
        <EmptyState as="h1" icon={ShoppingBag} title="Your cart is empty" action={<Button to="/shop">Shop products</Button>}>Add something to your cart to check out.</EmptyState>
      </div>
    )

  const placeOrder = async (e) => {
    e.preventDefault()
    const errs = {
      ...validate(contact, { name: [rules.required('Enter your name')], email: [rules.required('Enter your email'), rules.email()], phone: [rules.required('Enter your mobile number'), rules.phone()] }),
      ...(addressId === 'new' ? Object.fromEntries(Object.entries(validateAddress(address)).map(([k, v]) => ['addr_' + k, v])) : {}),
      ...(!agree ? { agree: 'Please accept the terms to place your order' } : {}),
    }
    setErrors(errs)
    if (Object.keys(errs).length) {
      setState({ placing: false, error: 'Please fix the highlighted fields.' })
      document.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    setState({ placing: true, error: '' })
    try {
      let shipTo = addressId === 'new' ? address : saved.find((a) => a.id === addressId)
      if (user && addressId === 'new' && saveAddress) shipTo = await accountService.addAddress(address)
      const order = await orderService.place({ items, couponCode: cart.coupon?.code, deliveryMethodId: deliveryId, paymentMethodId: paymentId, contact, address: shipTo })
      cart.clear()
      navigate(`/order-confirmation/${order.id}`, { replace: true, state: { order } })
    } catch (err) {
      setState({ placing: false, error: err.message })
    }
  }

  const addrErrors = Object.fromEntries(Object.entries(errors).filter(([k]) => k.startsWith('addr_')).map(([k, v]) => [k.slice(5), v]))
  const summary = quote ? { ...quote, mrpTotal: quote.subtotal + quote.tierSavings } : cart.summary
  const method = options.deliveryMethods.find((d) => d.id === deliveryId)

  return (
    <>
      <Seo title="Checkout" noindex />
      <PageHeader title="Checkout">
        <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
      </PageHeader>
      <form onSubmit={placeOrder} noValidate className="container-x grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          {!user && (
            <div className="neo-in flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-sm">
              <p className="text-ink-soft">Have an account? Log in to use saved addresses and track orders.</p>
              <Link to="/login?next=/checkout" className="inline-flex items-center gap-1 font-bold text-berry-700 hover:underline">Log in <ChevronRight className="size-4" /></Link>
            </div>
          )}

          <Step n={1} title="Contact details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full name" required autoComplete="name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} error={errors.name} className="sm:col-span-2" />
              <Input label="Email" type="email" required autoComplete="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} error={errors.email} hint="Order updates are sent here" />
              <Input label="Mobile number" type="tel" required autoComplete="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} error={errors.phone} />
            </div>
          </Step>

          <Step n={2} title="Delivery address">
            {saved.length > 0 && (
              <div className="mb-5 grid gap-3" role="radiogroup" aria-label="Saved addresses">
                {saved.map((a) => (
                  <RadioCard key={a.id} name="address" value={a.id} checked={addressId === a.id} onChange={() => setAddressId(a.id)} title={`${a.name}${a.isDefault ? ' · Default' : ''}`}>
                    {formatAddress(a)} · {a.phone}
                  </RadioCard>
                ))}
                <RadioCard name="address" value="new" checked={addressId === 'new'} onChange={() => setAddressId('new')} title="Use a new address" />
              </div>
            )}
            {addressId === 'new' && (
              <>
                <AddressFields value={address} onChange={setAddress} errors={addrErrors} />
                {user && <Checkbox className="mt-4" label="Save this address to my account" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />}
              </>
            )}
          </Step>

          <Step n={3} title="Delivery method">
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery method">
              {options.deliveryMethods.map((d) => {
                const free = d.freeAbove != null && cart.summary.subtotal - cart.summary.discount >= d.freeAbove
                return (
                  <RadioCard key={d.id} name="delivery" value={d.id} checked={deliveryId === d.id} onChange={() => setDeliveryId(d.id)} title={`${d.name} · ${free ? 'Free' : formatMoney(d.fee)}`}>
                    {d.eta}
                  </RadioCard>
                )
              })}
            </div>
          </Step>

          <Step n={4} title="Payment method">
            <FormAlert type="success">Phase 1 demo: no payment is taken. Real payments are connected in Phase 2.</FormAlert>
            <div className="mt-4 grid gap-3" role="radiogroup" aria-label="Payment method">
              {options.paymentMethods.map((p) => (
                <RadioCard key={p.id} name="payment" value={p.id} checked={paymentId === p.id} onChange={() => setPaymentId(p.id)} title={p.name}>{p.note}</RadioCard>
              ))}
            </div>
          </Step>

          <Step n={5} title="Review your order">
            <ul className="divide-y divide-line">
              {cart.lines.map((l) => (
                <li key={l.productId + l.variantId} className="flex items-center gap-4 py-3">
                  <div className="w-14 shrink-0"><ImageSlot image={l.product.images?.[0]} ratio="square" rounded="rounded-xl" label={false} /></div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-semibold text-plum-900">{l.product.name}</p>
                    <p className="text-ink-soft">{l.variant.label} · Qty {l.qty} · {formatMoney(l.pricing.unit)} each</p>
                  </div>
                  <p className="font-bold text-plum-900">{formatMoney(l.pricing.total)}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink-soft">Delivering to: <strong className="text-ink">{addressId === 'new' ? (address.line1 ? formatAddress(address) : 'new address above') : formatAddress(saved.find((a) => a.id === addressId) || {})}</strong></p>
            <p className="mt-1 text-sm text-ink-soft">Delivery: <strong className="text-ink">{method?.name}</strong> · {method?.eta}</p>
            <Checkbox className="mt-5" checked={agree} onChange={(e) => setAgree(e.target.checked)} error={errors.agree}
              label={<>I agree to the <Link to="/terms" className="font-semibold text-berry-700 underline">Terms & Conditions</Link> and <Link to="/shipping-returns" className="font-semibold text-berry-700 underline">Shipping & Returns policy</Link>.</>} />
          </Step>
        </div>

        <div className="space-y-4 lg:sticky lg:top-[calc(var(--header-h)+16px)] lg:self-start">
          <OrderSummary summary={summary} coupon={cart.coupon} shippingLabel={`Shipping (${method?.name?.toLowerCase() || 'standard'})`}>
            {state.error && <div className="mt-4"><FormAlert>{state.error}</FormAlert></div>}
            <Button type="submit" size="lg" className="mt-5 w-full" loading={state.placing}><Lock className="size-4" /> Place order · {formatMoney(summary.total)}</Button>
            <p className="mt-3 text-center text-xs text-ink-soft">Mock checkout. No payment is taken.</p>
          </OrderSummary>
        </div>
      </form>
    </>
  )
}
