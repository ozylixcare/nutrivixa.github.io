/**
 * IN-BROWSER MOCK API (Phase 1 only)
 * ------------------------------------------------------------------
 * Answers the same REST paths the Phase 2 backend will expose, using seed
 * data from ./data.js. Changes (orders, admin edits, reviews) persist in
 * localStorage so flows can be tested end to end in one browser.
 *
 * Nothing here is secure: authentication is simulated and no passwords
 * are stored. Phase 2 replaces this file with the real API.
 */
import * as seed from './data.js'
import { linePricing, shippingFor, couponDiscount, round2 } from '@/utils/pricing'

const DB_KEY = 'nv_mock_db_v2'
const TOKEN_KEY = 'nv_token'
const ADMIN_TOKEN_KEY = 'nv_admin_token'

/* ---------------- persistence ---------------- */

const clone = (o) => JSON.parse(JSON.stringify(o))

function freshDb() {
  return {
    products: clone(seed.products),
    categories: clone(seed.categories),
    concerns: clone(seed.concerns),
    reviews: clone(seed.reviews),
    banners: clone(seed.banners),
    articles: clone(seed.articles),
    faqs: clone(seed.faqs),
    coupons: clone(seed.coupons),
    deliveryMethods: clone(seed.deliveryMethods),
    paymentMethods: clone(seed.paymentMethods),
    settings: clone(seed.settings),
    pageContent: clone(seed.pageContent),
    media: [],
    users: [],
    sessions: {},
    addresses: [],
    orders: [],
    returns: [],
    newsletter: [],
    messages: [],
  }
}

let db = null
function load() {
  if (db) return db
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const fresh = freshDb()
      const saved = JSON.parse(raw)
      db = { ...fresh, ...saved, pageContent: { ...fresh.pageContent, ...saved.pageContent } }
    } else db = freshDb()
  } catch {
    db = freshDb()
  }
  return db
}
function save() {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch (e) {
    // Most likely the 5 MB localStorage quota (large uploaded images).
    throw new ApiError(507, 'Browser storage is full. Remove some uploaded images in Admin > Images.')
  }
}
/** Reset all mock data to the seed (used by Admin > Site settings). */
export function resetMockDb() {
  db = freshDb()
  save()
}

/* ---------------- helpers ---------------- */

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}
const notFound = (what = 'Resource') => {
  throw new ApiError(404, `${what} not found`)
}
const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const now = () => new Date().toISOString()

function ratingSummary(productId) {
  const list = load().reviews.filter((r) => r.productId === productId && r.status === 'approved')
  const counts = [5, 4, 3, 2, 1].map((star) => ({ star, count: list.filter((r) => r.rating === star).length }))
  const avg = list.length ? round2(list.reduce((s, r) => s + r.rating, 0) / list.length) : 0
  return { average: avg, count: list.length, breakdown: counts, placeholder: list.every((r) => r.isPlaceholder) }
}

const withRating = (p) => {
  const r = ratingSummary(p.id)
  const stock = (p.variants || []).reduce((s, v) => s + (Number(v.stock) || 0), 0)
  return { ...p, rating: r, totalStock: stock }
}

function currentUser(required = true) {
  const token = localStorage.getItem(TOKEN_KEY)
  const userId = token && load().sessions[token]
  const user = userId && db.users.find((u) => u.id === userId)
  if (!user && required) throw new ApiError(401, 'Please log in to continue')
  return user || null
}
function requireAdmin() {
  if (!localStorage.getItem(ADMIN_TOKEN_KEY)) throw new ApiError(401, 'Admin login required')
}

/* Launch checklist shown on the admin dashboard. The Phase 2 API should return the same shape. */
function setupChecklist() {
  const placeholders = (obj) => (JSON.stringify(obj || {}).match(/\[[^\]"]+\]/g) || []).length
  const s = db.settings || {}
  const noImage = db.products.filter((p) => !p.images?.[0]?.src).length
  const bannersNoImage = db.banners.filter((b) => !b.image?.src).length
  const homeLeft = placeholders(db.pageContent.home)
  const aboutLeft = placeholders(db.pageContent.about)
  const sampleProducts = db.products.filter((p) => p.isSample).length
  return [
    { id: 'products', label: sampleProducts ? `Replace the sample product details (${sampleProducts})` : 'Product details added', done: !sampleProducts, to: '/admin/products' },
    { id: 'productImages', label: noImage ? `Add product photos (${noImage} missing)` : 'Product photos added', done: !noImage, to: '/admin/products' },
    { id: 'banners', label: bannersNoImage ? `Add banner images (${bannersNoImage} missing)` : 'Banner images added', done: !bannersNoImage, to: '/admin/banners' },
    { id: 'home', label: homeLeft ? `Fill in homepage placeholders (${homeLeft})` : 'Homepage text complete', done: !homeLeft, to: '/admin/pages' },
    { id: 'about', label: aboutLeft ? `Fill in About page placeholders (${aboutLeft})` : 'About page complete', done: !aboutLeft, to: '/admin/pages' },
    { id: 'whatsapp', label: s.whatsappNumber ? 'WhatsApp number set' : 'Add the WhatsApp number', done: !!s.whatsappNumber, to: '/admin/settings' },
    { id: 'contact', label: s.supportEmail && !placeholders(s.supportEmail) ? 'Support email set' : 'Add the support email and phone', done: !!s.supportEmail && !placeholders(s.supportEmail), to: '/admin/settings' },
  ]
}

/* Sample orders so tracking and returns can be tried immediately. */
function seedOrdersFor(user) {
  const p1 = db.products[0]
  const p2 = db.products[1] || db.products[0]
  const mk = (id, status, daysAgo, items, history) => {
    const lines = items.map(([p, qty]) => {
      const v = p.variants[0]
      const lp = linePricing(p, v, qty)
      return { productId: p.id, slug: p.slug, name: p.name, variantId: v.id, variantLabel: v.label, qty, unitPrice: lp.unit, total: lp.total, image: p.images?.[0] || null }
    })
    const subtotal = lines.reduce((s, l) => s + l.total, 0)
    const created = new Date(Date.now() - daysAgo * 86400000)
    return {
      id,
      number: id.toUpperCase(),
      userId: user.id,
      isSample: true,
      status,
      createdAt: created.toISOString(),
      items: lines,
      totals: { subtotal, discount: 0, shipping: 0, total: subtotal },
      contact: { name: user.name, email: user.email, phone: user.phone || '' },
      address: { name: user.name, line1: '[Sample address]', city: '[City]', state: '[State]', pincode: '000000', phone: '' },
      delivery: { id: 'standard', name: 'Standard delivery' },
      payment: { id: 'upi', name: 'UPI (mock)' },
      timeline: history.map(([s, d]) => ({ status: s, at: new Date(created.getTime() + d * 86400000).toISOString() })),
    }
  }
  db.orders.push(
    mk(uid('nv'), 'delivered', 14, [[p1, 2], [p2, 1]], [['placed', 0], ['confirmed', 0.1], ['packed', 1], ['shipped', 2], ['out_for_delivery', 5], ['delivered', 5.4]]),
    mk(uid('nv'), 'shipped', 2, [[p2, 3]], [['placed', 0], ['confirmed', 0.1], ['packed', 0.8], ['shipped', 1.5]]),
  )
}

/* ---------------- query helpers ---------------- */

function queryProducts(q) {
  let list = load().products.filter((p) => p.status !== 'draft').map(withRating)
  const term = (q.q || '').trim().toLowerCase()
  if (term) {
    list = list.filter((p) =>
      [p.name, p.short, ...(p.tags || []), ...(p.ingredients || []).map((i) => i.name)].join(' ').toLowerCase().includes(term),
    )
  }
  const cats = q.category ? String(q.category).split(',') : []
  if (cats.length) {
    const ids = db.categories.filter((c) => cats.includes(c.slug)).map((c) => c.id)
    list = list.filter((p) => ids.includes(p.categoryId))
  }
  const cons = q.concern ? String(q.concern).split(',') : []
  if (cons.length) {
    const ids = db.concerns.filter((c) => cons.includes(c.slug)).map((c) => c.id)
    list = list.filter((p) => p.concernIds?.some((id) => ids.includes(id)))
  }
  if (q.minPrice) list = list.filter((p) => p.price >= Number(q.minPrice))
  if (q.maxPrice) list = list.filter((p) => p.price <= Number(q.maxPrice))
  if (q.inStock === 'true') list = list.filter((p) => p.totalStock > 0)
  if (q.minRating) list = list.filter((p) => p.rating.average >= Number(q.minRating))
  if (q.ids) {
    const ids = String(q.ids).split(',')
    list = list.filter((p) => ids.includes(p.id))
  }
  if (q.flag === 'featured') list = list.filter((p) => p.featured)
  if (q.flag === 'bestseller') list = list.filter((p) => p.bestseller)
  if (q.flag === 'new') list = list.filter((p) => p.isNew)

  const sorters = {
    featured: (a, b) => Number(b.featured) - Number(a.featured) || Number(b.bestseller) - Number(a.bestseller),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating.average - a.rating.average,
    newest: (a, b) => Number(b.isNew) - Number(a.isNew),
    discount: (a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp,
    name: (a, b) => a.name.localeCompare(b.name),
  }
  list.sort(sorters[q.sort] || sorters.featured)
  const total = list.length
  const limit = Number(q.limit) || total
  return { items: list.slice(0, limit), total }
}

/** Price an order server-side (the real API must do the same). */
function priceOrder({ items, couponCode, deliveryMethodId }) {
  const lines = items.map((it) => {
    const p = db.products.find((x) => x.id === it.productId) || notFound('Product')
    const v = p.variants.find((x) => x.id === it.variantId) || p.variants[0]
    if ((Number(v.stock) || 0) < it.qty) throw new ApiError(409, `Only ${v.stock} left of ${p.name} (${v.label})`)
    const lp = linePricing(p, v, it.qty)
    return { productId: p.id, slug: p.slug, name: p.name, variantId: v.id, variantLabel: v.label, qty: it.qty, unitPrice: lp.unit, total: lp.total, tierSavings: lp.tierSavings, image: p.images?.[0] || null }
  })
  const subtotal = round2(lines.reduce((s, l) => s + l.total, 0))
  const coupon = couponCode ? db.coupons.find((c) => c.active && c.code.toUpperCase() === couponCode.toUpperCase()) : null
  const discount = couponDiscount(coupon, subtotal)
  const method = db.deliveryMethods.find((d) => d.id === deliveryMethodId) || db.deliveryMethods[0]
  const shipping = shippingFor(method, subtotal - discount)
  return { lines, coupon, method, totals: { subtotal, discount, shipping, total: round2(subtotal - discount + shipping), tierSavings: round2(lines.reduce((s, l) => s + l.tierSavings, 0)) } }
}

/* ---------------- routes ---------------- */

const ADMIN_COLLECTIONS = ['products', 'categories', 'concerns', 'coupons', 'articles', 'banners', 'reviews', 'orders', 'returns', 'faqs', 'media', 'deliveryMethods']

const routes = [
  // Catalogue
  ['GET', '/products', ({ query }) => queryProducts(query)],
  ['GET', '/products/:slug', ({ params }) => {
    const p = load().products.find((x) => x.slug === params.slug || x.id === params.slug)
    if (!p || p.status === 'draft') notFound('Product')
    return withRating(p)
  }],
  ['GET', '/products/:id/related', ({ params }) => {
    const p = load().products.find((x) => x.id === params.id) || notFound('Product')
    return db.products
      .filter((x) => x.id !== p.id && x.status !== 'draft' && (x.categoryId === p.categoryId || x.concernIds.some((c) => p.concernIds.includes(c))))
      .slice(0, 4)
      .map(withRating)
  }],
  ['GET', '/products/:id/reviews', ({ params }) => ({
    items: load().reviews.filter((r) => r.productId === params.id && r.status === 'approved').sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    summary: ratingSummary(params.id),
  })],
  ['POST', '/products/:id/reviews', ({ params, body }) => {
    const user = currentUser(false)
    const r = { id: uid('r'), productId: params.id, rating: Number(body.rating), title: body.title, body: body.body, author: body.name || user?.name || 'Customer', verified: false, isPlaceholder: false, status: 'pending', createdAt: now() }
    db.reviews.push(r)
    save()
    return { ok: true, message: 'Thank you! Your review will appear after moderation.' }
  }],
  ['GET', '/categories', () => load().categories],
  ['GET', '/concerns', () => load().concerns],

  // Content
  ['GET', '/banners', () => load().banners.filter((b) => b.active !== false)],
  ['GET', '/articles', ({ query }) => {
    let list = [...load().articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    if (query.category) list = list.filter((a) => a.category === query.category)
    if (query.limit) list = list.slice(0, Number(query.limit))
    return { items: list, categories: db.articleCategories || seed.articleCategories }
  }],
  ['GET', '/articles/:slug', ({ params }) => {
    const a = load().articles.find((x) => x.slug === params.slug) || notFound('Article')
    const related = db.articles.filter((x) => x.id !== a.id && x.category === a.category).slice(0, 3)
    return { ...a, related }
  }],
  ['GET', '/faqs', () => load().faqs],
  ['GET', '/settings', () => load().settings],
  ['GET', '/pages/:key', ({ params }) => load().pageContent[params.key] || notFound('Page')],
  ['GET', '/checkout/options', () => ({ deliveryMethods: load().deliveryMethods, paymentMethods: db.paymentMethods })],
  ['POST', '/coupons/validate', ({ body }) => {
    const c = load().coupons.find((x) => x.active && x.code.toUpperCase() === String(body.code || '').trim().toUpperCase())
    if (!c) throw new ApiError(404, 'This coupon code is not valid')
    if ((body.subtotal || 0) < (c.minSubtotal || 0)) throw new ApiError(422, `Add items worth ₹${c.minSubtotal} or more to use this code`)
    return c
  }],
  ['POST', '/newsletter', ({ body }) => {
    load().newsletter.push({ email: body.email, at: now() })
    save()
    return { ok: true }
  }],
  ['POST', '/contact', ({ body }) => {
    load().messages.push({ ...body, id: uid('m'), at: now() })
    save()
    return { ok: true }
  }],

  // Auth (simulated: no passwords are stored or checked)
  ['POST', '/auth/register', ({ body }) => {
    load()
    const email = String(body.email).toLowerCase()
    if (db.users.some((u) => u.email === email)) throw new ApiError(409, 'An account with this email already exists. Please log in.')
    const user = { id: uid('u'), name: body.name, email, phone: body.phone || '', createdAt: now() }
    db.users.push(user)
    seedOrdersFor(user)
    const token = uid('t')
    db.sessions[token] = user.id
    save()
    localStorage.setItem(TOKEN_KEY, token)
    return { user, token }
  }],
  ['POST', '/auth/login', ({ body }) => {
    load()
    const email = String(body.email).toLowerCase()
    const user = db.users.find((u) => u.email === email)
    if (!user) throw new ApiError(401, 'No account found with this email. Please register first.')
    const token = uid('t')
    db.sessions[token] = user.id
    save()
    localStorage.setItem(TOKEN_KEY, token)
    return { user, token }
  }],
  ['POST', '/auth/logout', () => {
    const t = localStorage.getItem(TOKEN_KEY)
    if (t) delete load().sessions[t]
    save()
    localStorage.removeItem(TOKEN_KEY)
    return { ok: true }
  }],
  ['POST', '/auth/forgot-password', () => ({ ok: true })],
  ['GET', '/auth/me', () => currentUser(false)],

  // Account
  ['PATCH', '/account/profile', ({ body }) => {
    const u = currentUser()
    Object.assign(u, { name: body.name ?? u.name, phone: body.phone ?? u.phone })
    save()
    return u
  }],
  ['DELETE', '/account', () => {
    const u = currentUser()
    db.users = db.users.filter((x) => x.id !== u.id)
    db.addresses = db.addresses.filter((a) => a.userId !== u.id)
    for (const [t, id] of Object.entries(db.sessions)) if (id === u.id) delete db.sessions[t]
    // Orders are kept (anonymised) for legal and accounting records.
    db.orders.forEach((o) => {
      if (o.userId === u.id) {
        o.userId = null
        o.contact = { name: 'Deleted user', email: '', phone: '' }
      }
    })
    save()
    localStorage.removeItem(TOKEN_KEY)
    return { ok: true }
  }],
  ['GET', '/account/addresses', () => {
    const u = currentUser()
    return db.addresses.filter((a) => a.userId === u.id)
  }],
  ['POST', '/account/addresses', ({ body }) => {
    const u = currentUser()
    const mine = db.addresses.filter((a) => a.userId === u.id)
    const a = { ...body, id: uid('ad'), userId: u.id, isDefault: body.isDefault || mine.length === 0 }
    if (a.isDefault) mine.forEach((m) => (m.isDefault = false))
    db.addresses.push(a)
    save()
    return a
  }],
  ['PATCH', '/account/addresses/:id', ({ params, body }) => {
    const u = currentUser()
    const a = db.addresses.find((x) => x.id === params.id && x.userId === u.id) || notFound('Address')
    if (body.isDefault) db.addresses.filter((x) => x.userId === u.id).forEach((m) => (m.isDefault = false))
    Object.assign(a, body)
    save()
    return a
  }],
  ['DELETE', '/account/addresses/:id', ({ params }) => {
    const u = currentUser()
    db.addresses = db.addresses.filter((x) => !(x.id === params.id && x.userId === u.id))
    save()
    return { ok: true }
  }],
  ['GET', '/account/orders', () => {
    const u = currentUser()
    return db.orders.filter((o) => o.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }],
  ['GET', '/account/orders/:id', ({ params }) => {
    const u = currentUser()
    const o = db.orders.find((x) => x.id === params.id && x.userId === u.id) || notFound('Order')
    return { ...o, returns: db.returns.filter((r) => r.orderId === o.id) }
  }],
  ['GET', '/account/returns', () => {
    const u = currentUser()
    return db.returns.filter((r) => r.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }],
  ['POST', '/account/returns', ({ body }) => {
    const u = currentUser()
    const o = db.orders.find((x) => x.id === body.orderId && x.userId === u.id) || notFound('Order')
    if (o.status !== 'delivered') throw new ApiError(422, 'Returns can be requested only for delivered orders')
    const r = { id: uid('rt'), number: 'RT-' + Date.now().toString(36).toUpperCase(), userId: u.id, orderId: o.id, orderNumber: o.number, items: body.items, reason: body.reason, details: body.details, resolution: body.resolution, photos: body.photos || [], status: 'requested', createdAt: now(), timeline: [{ status: 'requested', at: now() }] }
    db.returns.push(r)
    save()
    return r
  }],

  // Orders
  ['POST', '/orders/quote', ({ body }) => {
    load()
    const q = priceOrder(body)
    return { ...q.totals, lines: q.lines, coupon: q.coupon }
  }],
  ['POST', '/orders', ({ body }) => {
    load()
    const user = currentUser(false)
    const q = priceOrder(body)
    q.lines.forEach((l) => {
      const v = db.products.find((p) => p.id === l.productId).variants.find((x) => x.id === l.variantId)
      v.stock = Math.max(0, (Number(v.stock) || 0) - l.qty)
    })
    const order = {
      id: uid('nv'),
      number: 'NV' + Date.now().toString().slice(-8),
      userId: user?.id || null,
      status: 'placed',
      createdAt: now(),
      items: q.lines,
      totals: q.totals,
      couponCode: q.coupon?.code || null,
      contact: body.contact,
      address: body.address,
      delivery: { id: q.method.id, name: q.method.name, eta: q.method.eta },
      payment: { id: body.paymentMethodId, name: (db.paymentMethods.find((p) => p.id === body.paymentMethodId)?.name || '') + ' (mock)' },
      timeline: [{ status: 'placed', at: now() }],
    }
    db.orders.push(order)
    save()
    return order
  }],
  ['GET', '/orders/:id', ({ params }) => load().orders.find((o) => o.id === params.id) || notFound('Order')],

  // Admin (mock: any non-empty ID/password is accepted; Phase 2 checks env vars on the server)
  ['POST', '/admin/login', ({ body }) => {
    if (!body.adminId || !body.password) throw new ApiError(401, 'Enter your admin ID and password')
    localStorage.setItem(ADMIN_TOKEN_KEY, uid('at'))
    return { ok: true, admin: { id: body.adminId } }
  }],
  ['POST', '/admin/logout', () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY)
    return { ok: true }
  }],
  ['GET', '/admin/stats', () => {
    requireAdmin()
    load()
    const revenue = db.orders.reduce((s, o) => s + (o.totals?.total || 0), 0)
    const lowStock = db.products.flatMap((p) => p.variants.filter((v) => Number(v.stock) <= 5).map((v) => ({ product: p.name, variant: v.label, stock: v.stock, id: p.id })))
    return {
      revenue,
      orders: db.orders.length,
      customers: db.users.length,
      products: db.products.length,
      pendingReviews: db.reviews.filter((r) => r.status === 'pending').length,
      openReturns: db.returns.filter((r) => !['refunded', 'rejected', 'closed'].includes(r.status)).length,
      lowStock,
      recentOrders: [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
      setup: setupChecklist(),
    }
  }],
  ['GET', '/admin/customers', () => {
    requireAdmin()
    return load().users.map((u) => ({ ...u, orders: db.orders.filter((o) => o.userId === u.id).length }))
  }],
  ['GET', '/admin/settings', () => (requireAdmin(), load().settings)],
  ['PUT', '/admin/settings', ({ body }) => {
    requireAdmin()
    load().settings = { ...db.settings, ...body }
    save()
    return db.settings
  }],
  ['GET', '/admin/pages/:key', ({ params }) => (requireAdmin(), load().pageContent[params.key] || {})],
  ['PUT', '/admin/pages/:key', ({ params, body }) => {
    requireAdmin()
    load().pageContent[params.key] = body
    save()
    return body
  }],
  ['POST', '/admin/reset', () => {
    requireAdmin()
    resetMockDb()
    return { ok: true }
  }],
  ['GET', '/admin/:collection', ({ params }) => {
    requireAdmin()
    if (!ADMIN_COLLECTIONS.includes(params.collection)) notFound('Collection')
    return load()[params.collection]
  }],
  ['GET', '/admin/:collection/:id', ({ params }) => {
    requireAdmin()
    return (load()[params.collection] || []).find((x) => x.id === params.id) || notFound()
  }],
  ['POST', '/admin/:collection', ({ params, body }) => {
    requireAdmin()
    if (!ADMIN_COLLECTIONS.includes(params.collection)) notFound('Collection')
    const item = { ...body, id: body.id || uid(params.collection.slice(0, 3)), createdAt: body.createdAt || now() }
    load()[params.collection].push(item)
    save()
    return item
  }],
  ['PATCH', '/admin/:collection/:id', ({ params, body }) => {
    requireAdmin()
    const list = load()[params.collection] || notFound('Collection')
    const item = list.find((x) => x.id === params.id) || notFound()
    // Status changes on orders/returns are appended to their timeline.
    if (body.status && body.status !== item.status && Array.isArray(item.timeline)) item.timeline.push({ status: body.status, at: now() })
    Object.assign(item, body)
    save()
    return item
  }],
  ['DELETE', '/admin/:collection/:id', ({ params }) => {
    requireAdmin()
    const list = load()[params.collection] || notFound('Collection')
    load()[params.collection] = list.filter((x) => x.id !== params.id)
    save()
    return { ok: true }
  }],
]

/* Compile "/products/:slug" into a regex once. */
const compiled = routes.map(([method, pattern, handler]) => {
  const keys = []
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '$')
  return { method, re, keys, handler }
})

/** Entry point used by services/client.js in mock mode. */
export async function handleMock(method, path, { query = {}, body } = {}) {
  // Simulated network latency so loading states are visible.
  await new Promise((r) => setTimeout(r, 120 + Math.random() * 180))
  for (const r of compiled) {
    if (r.method !== method) continue
    const m = path.match(r.re)
    if (!m) continue
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]))
    return clone(r.handler({ params, query, body: body || {} }) ?? null)
  }
  throw new ApiError(404, `No mock route for ${method} ${path}`)
}
