import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { MapPin, Package, Plus, Pencil, Trash2, RotateCcw, ChevronRight, Camera, X, AlertTriangle } from 'lucide-react'
import { Button, Input, Textarea, Select, Checkbox, FormAlert, Modal, EmptyState, ErrorState, Skeleton, ImageSlot, Badge } from '@/components/ui'
import { AddressFields, validateAddress, emptyAddress, formatAddress } from '@/components/account/AddressForm'
import { Timeline, StatusBadge, RETURN_STEPS } from '@/components/account/OrderTimeline'
import { WishlistList } from '../Wishlist'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { accountService } from '@/services'
import { rules, validate } from '@/utils/validation'
import { formatDate, formatMoney } from '@/utils/format'

const Card = ({ title, children, action }) => (
  <section className="flat rounded-3xl p-5 sm:p-7">
    {(title || action) && <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl">{title}</h2>{action}</div>}
    {children}
  </section>
)
const ListSkeleton = () => <div className="space-y-3"><Skeleton className="h-24" /><Skeleton className="h-24" /></div>

/* ---------- Profile ---------- */
export function Profile() {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const [v, setV] = useState({ name: user.name, phone: user.phone || '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ loading: false, error: '' })
  const submit = async (e) => {
    e.preventDefault()
    const errs = validate(v, { name: [rules.required('Enter your name')], phone: [rules.phone()] })
    setErrors(errs)
    if (Object.keys(errs).length) return
    setState({ loading: true, error: '' })
    try {
      setUser(await accountService.updateProfile(v))
      toast('Profile updated')
      setState({ loading: false, error: '' })
    } catch (err) {
      setState({ loading: false, error: err.message })
    }
  }
  return (
    <div className="space-y-6">
      <Card title="Profile">
        <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
          <Input label="Full name" required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} error={errors.name} autoComplete="name" />
          <Input label="Email" value={user.email} disabled hint="Contact support to change your email" />
          <Input label="Mobile number" type="tel" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} error={errors.phone} autoComplete="tel" />
          <div className="sm:col-span-2"><FormAlert>{state.error}</FormAlert></div>
          <div className="sm:col-span-2"><Button type="submit" loading={state.loading}>Save changes</Button></div>
        </form>
      </Card>
      <div className="grid gap-4 sm:grid-cols-3">
        {[['/account/orders', Package, 'Your orders', 'Track and manage orders'], ['/account/addresses', MapPin, 'Addresses', 'Manage delivery addresses'], ['/account/returns', RotateCcw, 'Returns', 'Request and track returns']].map(([to, I, t, d]) => (
          <Link key={to} to={to} className="neo-sm group rounded-3xl p-5 transition hover:-translate-y-0.5">
            <I className="size-6 text-berry-600" aria-hidden />
            <p className="mt-3 font-bold text-plum-900">{t}</p>
            <p className="text-sm text-ink-soft">{d}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

/* ---------- Addresses ---------- */
export function Addresses() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => accountService.addresses(), [])
  const [editing, setEditing] = useState(null) // null | address object (with or without id)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const save = async (e) => {
    e.preventDefault()
    const errs = validateAddress(editing)
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSaving(true)
    try {
      if (editing.id) await accountService.updateAddress(editing.id, editing)
      else await accountService.addAddress(editing)
      toast('Address saved')
      setEditing(null)
      reload()
    } catch (err) {
      toast(err.message, { type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="Saved addresses" action={<Button size="sm" onClick={() => { setErrors({}); setEditing({ ...emptyAddress }) }}><Plus className="size-4" /> Add address</Button>}>
      {loading ? <ListSkeleton /> : error ? <ErrorState error={error} onRetry={reload} /> : data.length === 0 ? (
        <EmptyState icon={MapPin} title="No saved addresses" action={<Button onClick={() => setEditing({ ...emptyAddress })}>Add your first address</Button>}>Save an address for faster checkout.</EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.map((a) => (
            <li key={a.id} className="neo-sm rounded-2xl p-5">
              <div className="flex items-center gap-2"><p className="font-bold text-plum-900">{a.name}</p>{a.isDefault && <Badge tone="leaf">Default</Badge>}</div>
              <p className="mt-1 text-sm text-ink-soft">{formatAddress(a)}</p>
              <p className="text-sm text-ink-soft">{a.phone}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="ghost" onClick={() => { setErrors({}); setEditing(a) }}><Pencil className="size-4" /> Edit</Button>
                {!a.isDefault && <Button size="sm" variant="ghost" onClick={async () => { await accountService.updateAddress(a.id, { isDefault: true }); reload() }}>Set as default</Button>}
                <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(a)}><Trash2 className="size-4" /> Delete</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit address' : 'Add address'} size="lg">
        {editing && (
          <form onSubmit={save} noValidate>
            <AddressFields value={editing} onChange={setEditing} errors={errors} showDefault />
            <div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" loading={saving}>Save address</Button></div>
          </form>
        )}
      </Modal>
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete this address?" size="sm"
        footer={<><Button variant="secondary" onClick={() => setConfirmDelete(null)}>Cancel</Button><Button variant="danger" onClick={async () => { await accountService.deleteAddress(confirmDelete.id); setConfirmDelete(null); reload(); toast('Address deleted', { type: 'info' }) }}>Delete</Button></>}>
        <p className="text-sm text-ink-soft">{confirmDelete && formatAddress(confirmDelete)}</p>
      </Modal>
    </Card>
  )
}

/* ---------- Orders ---------- */
export function Orders() {
  const { data, loading, error, reload } = useAsync(() => accountService.orders(), [])
  return (
    <Card title="Orders & tracking">
      {loading ? <ListSkeleton /> : error ? <ErrorState error={error} onRetry={reload} /> : data.length === 0 ? (
        <EmptyState icon={Package} title="No orders yet" action={<Button to="/shop">Start shopping</Button>}>Your orders will appear here.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {data.map((o) => (
            <li key={o.id}>
              <Link to={`/account/orders/${o.id}`} className="neo-sm flex items-center gap-4 rounded-2xl p-4 transition hover:-translate-y-0.5">
                <Package className="size-8 shrink-0 text-berry-600" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-bold text-plum-900">#{o.number} <StatusBadge status={o.status} /> {o.isSample && <Badge tone="grey">Sample order</Badge>}</p>
                  <p className="text-sm text-ink-soft">{formatDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.qty, 0)} items · {formatMoney(o.totals.total)}</p>
                </div>
                <ChevronRight className="size-5 text-plum-300" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function OrderDetail() {
  const { id } = useParams()
  const { data: o, loading, error, reload } = useAsync(() => accountService.order(id), [id])
  if (loading) return <ListSkeleton />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const canReturn = o.status === 'delivered' && !o.returns?.length
  return (
    <div className="space-y-6">
      <Link to="/account/orders" className="text-sm font-semibold text-berry-700 hover:underline">← All orders</Link>
      <Card title={`Order #${o.number}`} action={<StatusBadge status={o.status} />}>
        <p className="text-sm text-ink-soft">Placed on {formatDate(o.createdAt)} · {o.delivery?.name}</p>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="mb-4 text-lg">Tracking</h3>
            <Timeline history={o.timeline} status={o.status} />
            <p className="mt-4 text-xs text-ink-soft">Courier tracking link will appear here in Phase 2.</p>
          </div>
          <div>
            <h3 className="mb-4 text-lg">Items</h3>
            <ul className="space-y-3">
              {o.items.map((i) => (
                <li key={i.productId + i.variantId} className="flex items-center gap-3">
                  <div className="w-14 shrink-0"><ImageSlot image={i.image} ratio="square" rounded="rounded-xl" label={false} /></div>
                  <div className="min-w-0 flex-1 text-sm"><Link to={`/product/${i.slug}`} className="font-semibold text-plum-900 hover:text-berry-700">{i.name}</Link><p className="text-ink-soft">{i.variantLabel} · Qty {i.qty}</p></div>
                  <p className="text-sm font-bold">{formatMoney(i.total)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(o.totals.subtotal)}</dd></div>
              {o.totals.discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>− {formatMoney(o.totals.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Shipping</dt><dd>{o.totals.shipping ? formatMoney(o.totals.shipping) : 'Free'}</dd></div>
              <div className="flex justify-between font-bold text-plum-900"><dt>Total</dt><dd>{formatMoney(o.totals.total)}</dd></div>
            </dl>
            <p className="mt-4 text-sm text-ink-soft"><strong className="text-ink">Delivery address:</strong> {formatAddress(o.address)}</p>
            <p className="text-sm text-ink-soft"><strong className="text-ink">Payment:</strong> {o.payment?.name}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
          {canReturn && <Button to={`/account/returns/new?order=${o.id}`} variant="secondary"><RotateCcw className="size-4" /> Request a return</Button>}
          {o.returns?.length > 0 && <Button to="/account/returns" variant="ghost">View return status</Button>}
          {o.status !== 'delivered' && <p className="text-sm text-ink-soft">Returns can be requested once the order is delivered.</p>}
        </div>
      </Card>
    </div>
  )
}

/* ---------- Returns ---------- */
const REASONS = ['Damaged or leaking product', 'Wrong item received', 'Item missing from order', 'Product expired or near expiry', 'Allergic or adverse reaction', 'Changed my mind', 'Other']

export function ReturnRequest() {
  const navigate = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const orderId = params.get('order')
  const { data: orders, loading } = useAsync(() => accountService.orders(), [])
  const delivered = (orders || []).filter((o) => o.status === 'delivered')
  const [v, setV] = useState({ orderId: orderId || '', items: [], reason: '', details: '', resolution: 'refund', confirm: false })
  const [photos, setPhotos] = useState([])
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ loading: false, error: '' })
  const order = delivered.find((o) => o.id === v.orderId)

  const addPhotos = (files) => {
    const list = [...files].filter((f) => f.type.startsWith('image/'))
    const tooBig = list.find((f) => f.size > 5 * 1024 * 1024)
    if (tooBig) return setErrors((e) => ({ ...e, photos: `${tooBig.name} is larger than 5 MB` }))
    setErrors((e) => ({ ...e, photos: '' }))
    setPhotos((p) => [...p, ...list.map((f) => ({ name: f.name, size: f.size, url: URL.createObjectURL(f) }))].slice(0, 4))
  }
  const toggleItem = (key) => setV((s) => ({ ...s, items: s.items.includes(key) ? s.items.filter((k) => k !== key) : [...s.items, key] }))

  const submit = async (e) => {
    e.preventDefault()
    const errs = validate({ ...v, photosCount: photos.length }, {
      orderId: [rules.required('Choose an order')],
      items: [(x) => (x.length ? '' : 'Choose at least one item')],
      reason: [rules.required('Choose a reason')],
      details: [rules.required('Describe the issue'), rules.minLength(15, 'Please add a little more detail')],
      photosCount: [(n, all) => (['Damaged or leaking product', 'Wrong item received', 'Product expired or near expiry'].includes(all.reason) && !n ? 'Please add at least one photo for this reason' : '')],
      confirm: [rules.checked('Please confirm the details are correct')],
    })
    setErrors(errs)
    if (Object.keys(errs).length) return
    setState({ loading: true, error: '' })
    try {
      // Phase 2: photos are uploaded to storage first, then their URLs are sent.
      await accountService.requestReturn({ ...v, items: order.items.filter((i) => v.items.includes(i.productId + i.variantId)), photos: photos.map((p) => ({ name: p.name, size: p.size })) })
      toast('Return requested. We will review it shortly.')
      navigate('/account/returns')
    } catch (err) {
      setState({ loading: false, error: err.message })
    }
  }

  if (loading) return <ListSkeleton />
  if (!delivered.length) return <Card title="Request a return"><EmptyState icon={RotateCcw} title="No delivered orders">Returns can be requested for delivered orders only.</EmptyState></Card>

  return (
    <Card title="Request a return or refund">
      <form onSubmit={submit} noValidate className="space-y-5">
        <Select label="Order" required value={v.orderId} onChange={(e) => setV({ ...v, orderId: e.target.value, items: [] })} error={errors.orderId} placeholder="Choose an order" options={delivered.map((o) => ({ value: o.id, label: `#${o.number} · ${formatDate(o.createdAt)}` }))} />
        {order && (
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-plum-800">Items to return <span className="text-berry-600">*</span></legend>
            <div className="space-y-2">
              {order.items.map((i) => <Checkbox key={i.productId + i.variantId} label={`${i.qty} × ${i.name} (${i.variantLabel})`} checked={v.items.includes(i.productId + i.variantId)} onChange={() => toggleItem(i.productId + i.variantId)} />)}
            </div>
            {errors.items && <p role="alert" className="mt-1 text-sm font-medium text-red-700">{errors.items}</p>}
          </fieldset>
        )}
        <Select label="Reason" required value={v.reason} onChange={(e) => setV({ ...v, reason: e.target.value })} error={errors.reason} placeholder="Choose a reason" options={REASONS} />
        <Textarea label="Describe the issue" required value={v.details} onChange={(e) => setV({ ...v, details: e.target.value })} error={errors.details} />
        <div>
          <p className="mb-2 text-sm font-semibold text-plum-800">Photos (up to 4, max 5 MB each)</p>
          <div className="flex flex-wrap gap-3">
            {photos.map((p, i) => (
              <div key={p.url} className="neo-sm relative size-24 overflow-hidden rounded-2xl">
                <img src={p.url} alt={`Uploaded photo ${i + 1}: ${p.name}`} className="size-full object-cover" />
                <button type="button" onClick={() => setPhotos((ps) => ps.filter((x) => x !== p))} aria-label={`Remove photo ${p.name}`} className="neo-sm absolute right-1 top-1 grid size-7 place-items-center rounded-full"><X className="size-4" /></button>
              </div>
            ))}
            {photos.length < 4 && (
              <label className="neo-in flex size-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold text-plum-700 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-berry-500">
                <Camera className="size-6" aria-hidden /> Add photo
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addPhotos(e.target.files); e.target.value = '' }} />
              </label>
            )}
          </div>
          {errors.photos && <p role="alert" className="mt-1 text-sm font-medium text-red-700">{errors.photos}</p>}
          {errors.photosCount && <p role="alert" className="mt-1 text-sm font-medium text-red-700">{errors.photosCount}</p>}
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-plum-800">Preferred resolution</legend>
          <div className="flex flex-wrap gap-4 text-sm">
            {[['refund', 'Refund to original payment'], ['replacement', 'Replacement']].map(([val, label]) => (
              <label key={val} className="flex items-center gap-2"><input type="radio" name="resolution" value={val} checked={v.resolution === val} onChange={() => setV({ ...v, resolution: val })} className="size-4 accent-plum-700" /> {label}</label>
            ))}
          </div>
        </fieldset>
        <Checkbox label="I confirm these details are correct." checked={v.confirm} onChange={(e) => setV({ ...v, confirm: e.target.checked })} error={errors.confirm} />
        <FormAlert>{state.error}</FormAlert>
        <div className="flex flex-wrap gap-3"><Button type="submit" loading={state.loading}>Submit request</Button><Button to="/shipping-returns" variant="ghost">Read the returns policy</Button></div>
      </form>
    </Card>
  )
}

export function Returns() {
  const { data, loading, error, reload } = useAsync(() => accountService.returns(), [])
  return (
    <Card title="Returns & refunds" action={<Button size="sm" to="/account/returns/new"><Plus className="size-4" /> New request</Button>}>
      {loading ? <ListSkeleton /> : error ? <ErrorState error={error} onRetry={reload} /> : data.length === 0 ? (
        <EmptyState icon={RotateCcw} title="No return requests">If something isn't right with a delivered order, you can request a return here.</EmptyState>
      ) : (
        <ul className="space-y-4">
          {data.map((r) => (
            <li key={r.id} className="neo-sm rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-plum-900">{r.number} <span className="font-normal text-ink-soft">for order #{r.orderNumber}</span></p>
                <StatusBadge status={r.status} />
              </div>
              <p className="mt-1 text-sm text-ink-soft">{r.reason} · {r.resolution === 'refund' ? 'Refund' : 'Replacement'} · {formatDate(r.createdAt)}</p>
              <p className="mt-1 text-sm text-ink-soft">{r.items.map((i) => `${i.qty} × ${i.name}`).join(', ')}{r.photos?.length ? ` · ${r.photos.length} photo(s)` : ''}</p>
              <div className="mt-4">{r.status === 'rejected' ? <p className="text-sm font-semibold text-red-700">This request was not approved.</p> : <Timeline steps={RETURN_STEPS} history={r.timeline} status={r.status} />}</div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

/* ---------- Wishlist ---------- */
export function AccountWishlist() {
  return <Card title="Wishlist"><WishlistList /></Card>
}

/* ---------- Delete account ---------- */
export function DeleteAccount() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [ack, setAck] = useState(false)
  const [typed, setTyped] = useState('')
  const [open, setOpen] = useState(false)
  const [state, setState] = useState({ loading: false, error: '' })
  const ready = ack && typed.trim().toUpperCase() === 'DELETE'
  const doDelete = async () => {
    setState({ loading: true, error: '' })
    try {
      await accountService.deleteAccount()
      setUser(null)
      navigate('/', { replace: true })
    } catch (err) {
      setState({ loading: false, error: err.message })
    }
  }
  return (
    <Card title="Delete account">
      <div className="space-y-4 text-sm text-ink-soft">
        <p>Deleting your account is permanent. Here is exactly what happens:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong className="text-ink">Removed:</strong> your profile ({user.email}), saved addresses, wishlist and login.</li>
          <li><strong className="text-ink">Kept, without your name:</strong> past order and invoice records, because the law requires us to keep them for accounting and tax purposes. [Retention period to be confirmed in the Privacy Policy.]</li>
          <li>Open orders and return requests should be completed first.</li>
          <li>You can create a new account later with the same email, but your history will not come back.</li>
        </ul>
      </div>
      <div className="mt-6 space-y-4">
        <Checkbox label="I understand that this cannot be undone." checked={ack} onChange={(e) => setAck(e.target.checked)} />
        <Input label='Type "DELETE" to confirm' value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
        <Button variant="danger" disabled={!ready} onClick={() => setOpen(true)}><Trash2 className="size-4" /> Delete my account</Button>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Delete your account?" size="sm"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Keep my account</Button><Button variant="danger" loading={state.loading} onClick={doDelete}>Yes, delete</Button></>}>
        <p className="flex gap-2 text-sm text-ink-soft"><AlertTriangle className="size-5 shrink-0 text-red-700" aria-hidden /> This is your last chance to change your mind. Your account will be deleted immediately.</p>
        <FormAlert>{state.error}</FormAlert>
      </Modal>
    </Card>
  )
}
