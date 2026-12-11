import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { IndianRupee, ShoppingCart, Users, Package, Star, RotateCcw, AlertTriangle, Check, X, Trash2, Copy, Upload, RefreshCcw } from 'lucide-react'
import { Button, Input, Select, Textarea, Modal, Skeleton, ErrorState, EmptyState, FormAlert, Checkbox, ImageSlot, Stars, PlaceholderChip } from '@/components/ui'
import { ResourceManager } from '@/components/admin/ResourceManager'
import { SchemaForm, ImageField, fileToDataUrl } from '@/components/admin/Fields'
import { productConfig, categoryConfig, concernConfig, couponConfig, articleConfig, bannerConfig, faqConfig } from '@/components/admin/schemas'
import { StatusBadge, ORDER_STEPS, RETURN_STEPS, Timeline } from '@/components/account/OrderTimeline'
import { formatAddress } from '@/components/account/AddressForm'
import { useAsync } from '@/hooks/useAsync'
import { useToast } from '@/context/ToastContext'
import { useSettings } from '@/context/SettingsContext'
import { adminService } from '@/services'
import { formatMoney, formatDate, formatDateTime } from '@/utils/format'

const H1 = ({ children, intro }) => (
  <div className="mb-6"><h1 className="text-3xl">{children}</h1>{intro && <p className="mt-1 text-sm text-ink-soft">{intro}</p>}</div>
)
const Table = ({ head, children, min = 640 }) => (
  <div className="flat overflow-x-auto rounded-3xl">
    <table className="w-full text-left text-sm" style={{ minWidth: min }}>
      <thead className="text-plum-800"><tr>{head.map((h) => <th key={h} scope="col" className="px-5 py-4 font-bold">{h}</th>)}</tr></thead>
      <tbody>{children}</tbody>
    </table>
  </div>
)
const Td = ({ children, className = '' }) => <td className={`border-t border-line px-5 py-3 align-middle text-ink-soft ${className}`}>{children}</td>

/* ---------------- Dashboard ---------------- */
export function Dashboard() {
  const { data, loading, error, reload } = useAsync(() => adminService.stats(), [])
  if (loading) return <div className="grid gap-4 sm:grid-cols-3"><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /></div>
  if (error) return <ErrorState error={error} onRetry={reload} />
  const cards = [
    ['Revenue (all orders)', formatMoney(data.revenue), IndianRupee, '/admin/orders'],
    ['Orders', data.orders, ShoppingCart, '/admin/orders'],
    ['Customers', data.customers, Users, '/admin/customers'],
    ['Products', data.products, Package, '/admin/products'],
    ['Reviews to moderate', data.pendingReviews, Star, '/admin/reviews'],
    ['Open returns', data.openReturns, RotateCcw, '/admin/returns'],
  ]
  return (
    <div className="space-y-8">
      <H1 intro="Numbers below come from the mock data in this browser.">Dashboard</H1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map(([label, value, Icon, to]) => (
          <Link key={label} to={to} className="flat rounded-3xl p-5 transition hover:-translate-y-0.5">
            <Icon className="size-6 text-berry-600" aria-hidden />
            <p className="mt-3 text-2xl font-extrabold text-plum-900">{value}</p>
            <p className="text-sm text-ink-soft">{label}</p>
          </Link>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl">Recent orders</h2>
          {data.recentOrders.length ? (
            <Table head={['Order', 'Date', 'Status', 'Total']} min={480}>
              {data.recentOrders.map((o) => (
                <tr key={o.id}><Td><Link to={`/admin/orders?id=${o.id}`} className="font-semibold text-plum-900 hover:text-berry-700">#{o.number}</Link></Td><Td>{formatDate(o.createdAt)}</Td><Td><StatusBadge status={o.status} /></Td><Td>{formatMoney(o.totals.total)}</Td></tr>
              ))}
            </Table>
          ) : <EmptyState title="No orders yet">Orders placed on the store will appear here.</EmptyState>}
        </section>
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-xl"><AlertTriangle className="size-5 text-amber-600" aria-hidden /> Low stock (5 or fewer)</h2>
          {data.lowStock.length ? (
            <Table head={['Product', 'Variant', 'Stock']} min={420}>
              {data.lowStock.map((l) => <tr key={l.id + l.variant}><Td className="font-semibold text-plum-900">{l.product}</Td><Td>{l.variant}</Td><Td className={l.stock <= 0 ? 'font-bold text-red-700' : 'font-bold text-amber-700'}>{l.stock}</Td></tr>)}
            </Table>
          ) : <EmptyState title="All stocked up" />}
        </section>
      </div>
    </div>
  )
}

/* ---------------- Generic collections ---------------- */
export const AdminProducts = () => <ResourceManager config={productConfig} />
export const AdminCategories = () => <ResourceManager config={categoryConfig} />
export const AdminConcerns = () => <ResourceManager config={concernConfig} />
export const AdminCoupons = () => <ResourceManager config={couponConfig} />
export const AdminBlog = () => <ResourceManager config={articleConfig} />
export const AdminBanners = () => <ResourceManager config={bannerConfig} />
export const AdminFaq = () => <ResourceManager config={faqConfig} />

/* ---------------- Variants / Inventory / Price tiers ---------------- */
function useProducts() {
  return useAsync(() => adminService.list('products'), [])
}

/** Inline editor for every variant across all products. `mode` = 'inventory' | 'variants'. */
function VariantTable({ mode }) {
  const toast = useToast()
  const { data, loading, error, reload, setData } = useProducts()
  const [dirty, setDirty] = useState({})
  if (loading) return <Skeleton className="h-64" />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const setVariant = (pid, vid, patch) => {
    setData(data.map((p) => (p.id !== pid ? p : { ...p, variants: p.variants.map((v) => (v.id === vid ? { ...v, ...patch } : v)) })))
    setDirty((d) => ({ ...d, [pid]: true }))
  }
  const saveAll = async () => {
    await Promise.all(Object.keys(dirty).map((pid) => adminService.update('products', pid, { variants: data.find((p) => p.id === pid).variants })))
    setDirty({})
    toast('Changes saved')
  }
  const rows = data.flatMap((p) => p.variants.map((v) => ({ p, v })))
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">{rows.length} variants across {data.length} products. Add new variants from Products &gt; Edit.</p>
        <Button onClick={saveAll} disabled={!Object.keys(dirty).length}>Save changes</Button>
      </div>
      <Table head={mode === 'inventory' ? ['Product', 'Variant', 'SKU', 'Stock', 'Status'] : ['Product', 'Variant label', 'SKU', 'Price difference (₹)', 'Unit price']}>
        {rows.map(({ p, v }) => (
          <tr key={p.id + v.id}>
            <Td className="font-semibold text-plum-900">{p.name}</Td>
            {mode === 'inventory' ? (
              <>
                <Td>{v.label}</Td>
                <Td><code>{v.sku}</code></Td>
                <Td><input type="number" min="0" aria-label={`Stock for ${p.name} ${v.label}`} value={v.stock} onChange={(e) => setVariant(p.id, v.id, { stock: Number(e.target.value) })} className="neo-in h-10 w-24 rounded-xl px-3 outline-none focus:ring-2 focus:ring-berry-400" /></Td>
                <Td>{Number(v.stock) <= 0 ? <span className="font-bold text-red-700">Out of stock</span> : Number(v.stock) <= 5 ? <span className="font-bold text-amber-700">Low</span> : 'OK'}</Td>
              </>
            ) : (
              <>
                <Td><input aria-label={`Label for ${p.name} variant`} value={v.label} onChange={(e) => setVariant(p.id, v.id, { label: e.target.value })} className="neo-in h-10 w-40 rounded-xl px-3 outline-none focus:ring-2 focus:ring-berry-400" /></Td>
                <Td><input aria-label={`SKU for ${p.name} ${v.label}`} value={v.sku} onChange={(e) => setVariant(p.id, v.id, { sku: e.target.value })} className="neo-in h-10 w-32 rounded-xl px-3 outline-none focus:ring-2 focus:ring-berry-400" /></Td>
                <Td><input type="number" aria-label={`Price difference for ${p.name} ${v.label}`} value={v.priceDelta} onChange={(e) => setVariant(p.id, v.id, { priceDelta: Number(e.target.value) })} className="neo-in h-10 w-28 rounded-xl px-3 outline-none focus:ring-2 focus:ring-berry-400" /></Td>
                <Td>{formatMoney(p.price + (Number(v.priceDelta) || 0))}</Td>
              </>
            )}
          </tr>
        ))}
      </Table>
    </>
  )
}
export const AdminInventory = () => <><H1 intro="Update stock levels. Variants with 5 or fewer units are flagged.">Inventory</H1><VariantTable mode="inventory" /></>
export const AdminVariants = () => <><H1 intro="Pack sizes and SKUs for every product.">Variants</H1><VariantTable mode="variants" /></>

export function AdminPriceTiers() {
  const toast = useToast()
  const { data, loading, error, reload } = useProducts()
  const [edit, setEdit] = useState(null)
  if (loading) return <Skeleton className="h-64" />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const save = async () => {
    const tiers = edit.tiers.map((t) => ({ ...t, minQty: Number(t.minQty), discountPct: Number(t.discountPct) })).sort((a, b) => a.minQty - b.minQty)
    if (!tiers.some((t) => t.minQty === 1)) return toast('Include a tier for quantity 1', { type: 'error' })
    await adminService.update('products', edit.id, { tiers })
    setEdit(null)
    reload()
    toast('Price tiers saved')
  }
  return (
    <>
      <H1 intro="Volume discounts per product. The highest tier reached applies to every unit.">Price tiers</H1>
      <Table head={['Product', 'Base price', 'Tiers', '']}>
        {data.map((p) => (
          <tr key={p.id}>
            <Td className="font-semibold text-plum-900">{p.name}</Td>
            <Td>{formatMoney(p.price)}</Td>
            <Td>{p.tiers.map((t) => `${t.minQty}+ → ${t.discountPct}%`).join(' · ')}</Td>
            <Td className="text-right"><Button size="sm" variant="ghost" onClick={() => setEdit(structuredClone(p))}>Edit tiers</Button></Td>
          </tr>
        ))}
      </Table>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={`Price tiers: ${edit?.name || ''}`} size="lg" footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>Save</Button></>}>
        {edit && <SchemaForm schema={productConfig.schema().filter((f) => f.name === 'tiers')} value={edit} onChange={setEdit} />}
      </Modal>
    </>
  )
}

/* ---------------- Orders ---------------- */
export function AdminOrders() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => adminService.list('orders'), [])
  const [open, setOpen] = useState(null)
  const [filter, setFilter] = useState('')
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id')
    if (id && data) setOpen(data.find((o) => o.id === id) || null)
  }, [data])
  if (loading) return <Skeleton className="h-64" />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const list = [...data].filter((o) => !filter || o.status === filter).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const setStatus = async (o, status) => {
    const updated = await adminService.update('orders', o.id, { status })
    setOpen(updated)
    reload()
    toast(`Order #${o.number} marked ${status.replace(/_/g, ' ')}`)
  }
  return (
    <>
      <H1 intro="Change an order's status to update the customer's tracking timeline.">Orders</H1>
      <Select aria-label="Filter by status" className="mb-4 max-w-xs" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="All statuses" options={[...ORDER_STEPS.map((s) => ({ value: s.key, label: s.label })), { value: 'cancelled', label: 'Cancelled' }]} />
      {list.length === 0 ? <EmptyState title="No orders">Orders placed on the store appear here.</EmptyState> : (
        <Table head={['Order', 'Customer', 'Date', 'Items', 'Total', 'Status', '']}>
          {list.map((o) => (
            <tr key={o.id}>
              <Td className="font-semibold text-plum-900">#{o.number}</Td>
              <Td>{o.contact?.name}<br /><span className="text-xs">{o.contact?.email}</span></Td>
              <Td>{formatDate(o.createdAt)}</Td>
              <Td>{o.items.reduce((s, i) => s + i.qty, 0)}</Td>
              <Td>{formatMoney(o.totals.total)}</Td>
              <Td><StatusBadge status={o.status} /></Td>
              <Td className="text-right"><Button size="sm" variant="ghost" onClick={() => setOpen(o)}>View</Button></Td>
            </tr>
          ))}
        </Table>
      )}
      <Modal open={!!open} onClose={() => setOpen(null)} title={open ? `Order #${open.number}` : ''} size="lg">
        {open && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3 text-sm text-ink-soft">
              <p><strong className="text-ink">Customer:</strong> {open.contact?.name} · {open.contact?.email} · {open.contact?.phone}</p>
              <p><strong className="text-ink">Ship to:</strong> {formatAddress(open.address || {})}</p>
              <p><strong className="text-ink">Delivery:</strong> {open.delivery?.name} · <strong className="text-ink">Payment:</strong> {open.payment?.name}</p>
              {open.couponCode && <p><strong className="text-ink">Coupon:</strong> {open.couponCode}</p>}
              <ul className="divide-y divide-line">{open.items.map((i) => <li key={i.productId + i.variantId} className="flex justify-between py-2"><span>{i.qty} × {i.name} ({i.variantLabel})</span><span>{formatMoney(i.total)}</span></li>)}</ul>
              <p className="text-right font-bold text-plum-900">Total {formatMoney(open.totals.total)}</p>
              <Select label="Update status" value={open.status} onChange={(e) => setStatus(open, e.target.value)} options={[...ORDER_STEPS.map((s) => ({ value: s.key, label: s.label })), { value: 'cancelled', label: 'Cancelled' }]} />
            </div>
            <div><Timeline history={open.timeline} status={open.status} /></div>
          </div>
        )}
      </Modal>
    </>
  )
}

/* ---------------- Returns ---------------- */
export function AdminReturns() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => adminService.list('returns'), [])
  if (loading) return <Skeleton className="h-64" />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const setStatus = async (r, status) => {
    await adminService.update('returns', r.id, { status })
    reload()
    toast(`Return ${r.number} updated`)
  }
  return (
    <>
      <H1 intro="Approve, reject or refund return requests. Customers see the status in My Account.">Returns & refunds</H1>
      {data.length === 0 ? <EmptyState icon={RotateCcw} title="No return requests" /> : (
        <div className="space-y-4">
          {[...data].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((r) => (
            <article key={r.id} className="flat rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-bold text-plum-900">{r.number} · order #{r.orderNumber}</p>
                <StatusBadge status={r.status} />
              </div>
              <p className="mt-2 text-sm text-ink-soft"><strong className="text-ink">Reason:</strong> {r.reason} · <strong className="text-ink">Wants:</strong> {r.resolution}</p>
              <p className="text-sm text-ink-soft">{r.details}</p>
              <p className="mt-1 text-sm text-ink-soft"><strong className="text-ink">Items:</strong> {r.items.map((i) => `${i.qty} × ${i.name}`).join(', ')} · <strong className="text-ink">Photos:</strong> {r.photos?.length || 0} (uploaded to storage in Phase 2)</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[...RETURN_STEPS.slice(1), { key: 'rejected', label: 'Reject' }].map((s) => (
                  <Button key={s.key} size="sm" variant={s.key === 'rejected' ? 'ghost' : 'secondary'} disabled={r.status === s.key} onClick={() => setStatus(r, s.key)}>{s.key === 'rejected' ? 'Reject' : `Mark ${s.label.toLowerCase()}`}</Button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

/* ---------------- Customers ---------------- */
export function AdminCustomers() {
  const { data, loading, error, reload } = useAsync(() => adminService.customers(), [])
  if (loading) return <Skeleton className="h-64" />
  if (error) return <ErrorState error={error} onRetry={reload} />
  return (
    <>
      <H1 intro="Registered customers. Passwords are never visible to admins.">Customers</H1>
      {data.length === 0 ? <EmptyState icon={Users} title="No customers yet">Accounts created on the store appear here.</EmptyState> : (
        <Table head={['Name', 'Email', 'Mobile', 'Joined', 'Orders']}>
          {data.map((u) => <tr key={u.id}><Td className="font-semibold text-plum-900">{u.name}</Td><Td>{u.email}</Td><Td>{u.phone || '—'}</Td><Td>{formatDate(u.createdAt)}</Td><Td>{u.orders}</Td></tr>)}
        </Table>
      )}
    </>
  )
}

/* ---------------- Reviews ---------------- */
export function AdminReviews() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => Promise.all([adminService.list('reviews'), adminService.list('products')]), [])
  const [filter, setFilter] = useState('pending')
  if (loading) return <Skeleton className="h-64" />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const [reviews, products] = data
  const name = (id) => products.find((p) => p.id === id)?.name || id
  const list = reviews.filter((r) => !filter || r.status === filter).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const act = async (r, status) => {
    if (status === 'delete') await adminService.remove('reviews', r.id)
    else await adminService.update('reviews', r.id, { status })
    reload()
    toast('Review updated')
  }
  return (
    <>
      <H1 intro="New reviews wait here until approved. Remove reviews that contain medical claims or personal health data.">Reviews</H1>
      <Select aria-label="Filter reviews" className="mb-4 max-w-xs" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="All reviews" options={[{ value: 'pending', label: 'Pending' }, { value: 'approved', label: 'Approved' }, { value: 'rejected', label: 'Rejected' }]} />
      {list.length === 0 ? <EmptyState icon={Star} title="Nothing here">No reviews with this status.</EmptyState> : (
        <ul className="space-y-3">
          {list.map((r) => (
            <li key={r.id} className="flat rounded-3xl p-5">
              <div className="flex flex-wrap items-center gap-2"><Stars value={r.rating} /><strong className="text-plum-900">{r.title}</strong>{r.isPlaceholder && <PlaceholderChip />}<span className="text-xs text-ink-soft">on {name(r.productId)} · {r.author} · {formatDateTime(r.createdAt)}</span></div>
              <p className="mt-2 text-sm text-ink-soft">{r.body}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {r.status !== 'approved' && <Button size="sm" variant="leaf" onClick={() => act(r, 'approved')}><Check className="size-4" /> Approve</Button>}
                {r.status !== 'rejected' && <Button size="sm" variant="secondary" onClick={() => act(r, 'rejected')}><X className="size-4" /> Reject</Button>}
                <Button size="sm" variant="ghost" onClick={() => act(r, 'delete')}><Trash2 className="size-4" /> Delete</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/* ---------------- Images (media library) ---------------- */
export function AdminImages() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => adminService.list('media'), [])
  const [busy, setBusy] = useState(false)
  if (loading) return <Skeleton className="h-64" />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const upload = async (files) => {
    setBusy(true)
    try {
      for (const f of files) {
        const src = await fileToDataUrl(f)
        await adminService.create('media', { src, alt: f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '), name: f.name })
      }
      reload()
      toast('Images uploaded')
    } catch (e) {
      toast(e.message, { type: 'error' })
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <H1 intro="Upload images once and reuse them. In Phase 1 images are resized and stored in this browser (about 5 MB total). Phase 2 stores them in cloud storage.">Images</H1>
      <label className="neo-in mb-6 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-plum-200 p-8 text-center text-sm font-semibold text-plum-800 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-berry-500">
        <Upload className="size-8 text-berry-600" aria-hidden /> {busy ? 'Uploading…' : 'Choose images to upload'}
        <span className="text-xs font-normal text-ink-soft">JPG, PNG or WebP. Large images are resized automatically.</span>
        <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { upload([...e.target.files]); e.target.value = '' }} />
      </label>
      {data.length === 0 ? <EmptyState title="No images yet">Uploaded images appear here with editable alt text.</EmptyState> : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((m) => (
            <li key={m.id} className="flat rounded-3xl p-3">
              <ImageSlot image={m} ratio="landscape" rounded="rounded-2xl" />
              <Input className="mt-3" label="Alt text" defaultValue={m.alt} onBlur={async (e) => { await adminService.update('media', m.id, { alt: e.target.value }); toast('Alt text saved') }} />
              <div className="mt-2 flex gap-2">
                <Button size="sm" variant="ghost" onClick={async () => { await navigator.clipboard.writeText(m.src); toast('Image address copied', { type: 'info' }) }}><Copy className="size-4" /> Copy</Button>
                <Button size="sm" variant="ghost" onClick={async () => { await adminService.remove('media', m.id); reload() }}><Trash2 className="size-4" /> Delete</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/* ---------------- Page content ---------------- */
const aboutSchema = [
  { name: 'story', label: 'Brand story', type: 'textarea', rows: 5, wide: true },
  { name: 'vision', label: 'Vision', type: 'textarea', rows: 2, wide: true },
  { name: 'mission', label: 'Mission', type: 'textarea', rows: 2, wide: true },
  { name: 'values', label: 'Values', type: 'list', itemLabel: 'value', fields: [{ name: 'title', label: 'Title' }, { name: 'text', label: 'Text', type: 'textarea', rows: 2 }] },
  { name: 'process', label: 'Manufacturing process steps', type: 'list', itemLabel: 'step', fields: [{ name: 'title', label: 'Title' }, { name: 'text', label: 'Text', type: 'textarea', rows: 2 }] },
  { name: 'quality', label: 'Quality standards', type: 'textarea', rows: 3, wide: true },
  { name: 'certifications', label: 'Certifications', type: 'list', itemLabel: 'certificate', hint: 'List only certifications Nutrivixa actually holds.', fields: [{ name: 'name', label: 'Name' }, { name: 'image', label: 'Certificate image', type: 'image' }] },
  { name: 'company', label: 'Company details', type: 'list', itemLabel: 'detail', fields: [{ name: 'label', label: 'Label' }, { name: 'value', label: 'Value' }] },
]
export function AdminPages() {
  const toast = useToast()
  const { data, loading, error, reload, setData } = useAsync(() => adminService.page('about'), [])
  const [saving, setSaving] = useState(false)
  if (loading) return <Skeleton className="h-64" />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const save = async () => {
    setSaving(true)
    await adminService.savePage('about', data)
    setSaving(false)
    toast('About page saved')
  }
  return (
    <>
      <H1 intro="Text in [square brackets] shows a 'Placeholder' label on the site until you replace it. Legal pages are managed as drafts until you send the approved text.">Page content: About us</H1>
      <div className="flat rounded-3xl p-5 sm:p-7">
        <SchemaForm schema={aboutSchema} value={data} onChange={setData} />
        <div className="mt-6 flex gap-3"><Button onClick={save} loading={saving}>Save page</Button><Button to="/about" variant="ghost" target="_blank">Preview</Button></div>
      </div>
    </>
  )
}

/* ---------------- Settings ---------------- */
const settingsSchema = [
  { section: 'Live chat (WhatsApp)' },
  { name: 'whatsappNumber', label: 'WhatsApp number', hint: 'Digits only, with country code, e.g. 919876543210' },
  { name: 'whatsappGreeting', label: 'Message prefix', hint: 'Added before the visitor’s message' },
  { name: 'chatQuickQuestions', label: 'Quick questions', type: 'lines' },
  { section: 'Contact & location' },
  { name: 'supportEmail', label: 'Support email' },
  { name: 'supportPhone', label: 'Support phone' },
  { name: 'address', label: 'Address', type: 'textarea', rows: 2 },
  { name: 'businessHours', label: 'Business hours' },
  { name: 'mapEmbedUrl', label: 'Google Maps embed URL', hint: 'Google Maps > Share > Embed a map > copy the src link (https://www.google.com/maps/embed?...)' },
  { section: 'Store' },
  { name: 'announcement', label: 'Announcement bar text', type: 'textarea', rows: 2, wide: true },
]
export function AdminSettings() {
  const toast = useToast()
  const { reload: reloadPublic } = useSettings()
  const { data, loading, error, reload, setData } = useAsync(() => Promise.all([adminService.settings(), adminService.list('deliveryMethods')]), [])
  const [saving, setSaving] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  if (loading) return <Skeleton className="h-64" />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const [settings, delivery] = data
  const save = async () => {
    const wa = String(settings.whatsappNumber || '').replace(/\D/g, '')
    if (wa && (wa.length < 10 || wa.length > 15)) return toast('Enter the WhatsApp number with country code (10–15 digits)', { type: 'error' })
    setSaving(true)
    await adminService.saveSettings({ ...settings, whatsappNumber: wa })
    await Promise.all(delivery.map((d) => adminService.update('deliveryMethods', d.id, { fee: Number(d.fee) || 0, freeAbove: d.freeAbove === '' || d.freeAbove == null ? null : Number(d.freeAbove), eta: d.eta, name: d.name })))
    reloadPublic()
    setSaving(false)
    toast('Settings saved')
  }
  return (
    <>
      <H1 intro="Changes apply to the store immediately (in this browser for Phase 1).">Site settings</H1>
      <div className="space-y-6">
        <div className="flat rounded-3xl p-5 sm:p-7"><SchemaForm schema={settingsSchema} value={settings} onChange={(s) => setData([s, delivery])} /></div>
        <div className="flat rounded-3xl p-5 sm:p-7">
          <h2 className="text-lg">Delivery methods</h2>
          <div className="mt-4 space-y-4">
            {delivery.map((d, i) => (
              <div key={d.id} className="grid gap-3 sm:grid-cols-4">
                <Input label="Name" value={d.name} onChange={(e) => setData([settings, delivery.map((x, j) => (j === i ? { ...x, name: e.target.value } : x))])} />
                <Input label="Fee (₹)" type="number" value={d.fee} onChange={(e) => setData([settings, delivery.map((x, j) => (j === i ? { ...x, fee: e.target.value } : x))])} />
                <Input label="Free above (₹)" type="number" value={d.freeAbove ?? ''} hint="Blank = never free" onChange={(e) => setData([settings, delivery.map((x, j) => (j === i ? { ...x, freeAbove: e.target.value } : x))])} />
                <Input label="Estimate" value={d.eta} onChange={(e) => setData([settings, delivery.map((x, j) => (j === i ? { ...x, eta: e.target.value } : x))])} />
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={save} loading={saving}>Save settings</Button>
          <Button variant="ghost" onClick={() => setResetOpen(true)}><RefreshCcw className="size-4" /> Reset all demo data</Button>
        </div>
      </div>
      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Reset demo data?" size="sm"
        footer={<><Button variant="secondary" onClick={() => setResetOpen(false)}>Cancel</Button><Button variant="danger" onClick={async () => { await adminService.resetMockData(); window.location.reload() }}>Reset</Button></>}>
        <p className="text-sm text-ink-soft">All products, orders, customers, settings and images saved in this browser go back to the original sample data. You will need to log in again.</p>
      </Modal>
    </>
  )
}
