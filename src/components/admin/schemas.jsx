/**
 * Admin collection definitions. Adding a field here adds it to the admin
 * form; no page code changes are needed. Phase 2 should validate the same
 * fields on the server.
 */
import { catalogService } from '@/services'
import { formatMoney } from '@/utils/format'

const yesNo = (b) => (b ? 'Yes' : '—')
const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

export const productConfig = {
  collection: 'products',
  title: 'Products',
  singular: 'Product',
  intro: 'Everything on the product page is edited here, including variants, price tiers and images.',
  loadExtra: async () => {
    const [categories, concerns] = await Promise.all([catalogService.listCategories(), catalogService.listConcerns()])
    return { categories, concerns }
  },
  columns: [
    { label: 'Product', render: (p) => <span className="font-semibold text-plum-900">{p.name}</span> },
    { label: 'Category', render: (p, x) => x?.categories.find((c) => c.id === p.categoryId)?.name || '—' },
    { label: 'Price', render: (p) => formatMoney(p.price) },
    { label: 'Stock', render: (p) => p.variants?.reduce((s, v) => s + (Number(v.stock) || 0), 0) },
    { label: 'Status', render: (p) => (p.status === 'draft' ? 'Draft' : 'Active') },
  ],
  defaults: {
    name: '', slug: '', status: 'draft', categoryId: '', concernIds: [], short: '', description: '', price: 0, mrp: 0,
    images: [{ src: '', alt: '' }], variants: [{ id: '', label: 'Default', sku: '', stock: 0, priceDelta: 0 }],
    tiers: [{ minQty: 1, discountPct: 0, label: 'Buy 1' }, { minQty: 2, discountPct: 10, label: 'Buy 2' }, { minQty: 3, discountPct: 15, label: 'Buy 3+' }],
    benefits: [], ingredients: [], howToUse: [], whoFor: [], warnings: [], storage: '', shelfLife: '',
    manufacturer: { name: '', address: '', license: '', countryOfOrigin: '' }, tags: [], faqs: [], featured: false, bestseller: false, isNew: true, isSample: false,
  },
  // Manufacturer is nested; flatten it for the form and back.
  toForm: (p) => ({ ...p, mfgName: p.manufacturer?.name, mfgAddress: p.manufacturer?.address, mfgLicense: p.manufacturer?.license, mfgCountry: p.manufacturer?.countryOfOrigin }),
  fromForm: (f) => {
    const { mfgName, mfgAddress, mfgLicense, mfgCountry, ...p } = f
    return {
      ...p,
      manufacturer: { name: mfgName || '', address: mfgAddress || '', license: mfgLicense || '', countryOfOrigin: mfgCountry || '' },
      variants: (p.variants || []).map((v) => ({ ...v, id: v.id || uid('v'), stock: Number(v.stock) || 0, priceDelta: Number(v.priceDelta) || 0 })),
      tiers: (p.tiers || []).map((t) => ({ ...t, minQty: Number(t.minQty) || 1, discountPct: Number(t.discountPct) || 0 })).sort((a, b) => a.minQty - b.minQty),
    }
  },
  validate: (p, all) => {
    if (!p.name?.trim()) return 'Product name is required'
    if (!p.categoryId) return 'Choose a category'
    if (!(Number(p.price) > 0)) return 'Enter a selling price above 0'
    if (!p.variants?.length) return 'Add at least one variant'
    if (p.images?.some((i) => i.src && !i.alt?.trim())) return 'Every image needs alt text'
    if (p.slug && all.some((x) => x.slug === p.slug && x.id !== p.id)) return 'Another product already uses this URL slug'
    if (!p.tiers?.some((t) => Number(t.minQty) === 1)) return 'Price tiers must include a tier for quantity 1'
    return ''
  },
  schema: (x) => [
    { name: 'name', label: 'Product name', required: true },
    { name: 'slug', label: 'URL slug', type: 'slug' },
    { name: 'categoryId', label: 'Category', type: 'select', required: true, options: (x?.categories || []).map((c) => ({ value: c.id, label: c.name })) },
    { name: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active (visible)' }, { value: 'draft', label: 'Draft (hidden)' }] },
    { name: 'concernIds', label: 'Concerns', type: 'multiselect', options: (x?.concerns || []).map((c) => ({ value: c.id, label: c.name })) },
    { name: 'short', label: 'Short description', type: 'textarea', rows: 2, wide: true },
    { name: 'description', label: 'Full description', type: 'textarea', rows: 4, wide: true },
    { section: 'Pricing' },
    { name: 'price', label: 'Selling price (₹)', type: 'number', required: true },
    { name: 'mrp', label: 'MRP (₹)', type: 'number' },
    { name: 'tiers', label: 'Price tiers (volume discounts)', type: 'list', itemLabel: 'tier', hint: 'The highest tier whose minimum quantity is reached applies to every unit.', fields: [
      { name: 'label', label: 'Label', default: 'Buy 2' }, { name: 'minQty', label: 'Minimum quantity', type: 'number', default: 2 }, { name: 'discountPct', label: 'Discount %', type: 'number', default: 10 },
    ] },
    { section: 'Variants & stock' },
    { name: 'variants', label: 'Variants', type: 'list', itemLabel: 'variant', fields: [
      { name: 'label', label: 'Label (e.g. 60 capsules)' }, { name: 'sku', label: 'SKU' }, { name: 'stock', label: 'Stock', type: 'number' }, { name: 'priceDelta', label: 'Price difference (₹)', type: 'number', hint: 'Added to the base price' },
    ] },
    { section: 'Images' },
    { name: 'images', label: 'Product images', type: 'images' },
    { section: 'Product details' },
    { name: 'benefits', label: 'Benefits', type: 'lines' },
    { name: 'ingredients', label: 'Ingredients', type: 'list', itemLabel: 'ingredient', fields: [{ name: 'name', label: 'Ingredient' }, { name: 'amount', label: 'Amount per serving' }, { name: 'purpose', label: 'Purpose' }] },
    { name: 'howToUse', label: 'How to use', type: 'lines' },
    { name: 'whoFor', label: "Who it's for", type: 'lines' },
    { name: 'warnings', label: 'Warnings', type: 'lines' },
    { name: 'storage', label: 'Storage', type: 'textarea', rows: 2 },
    { name: 'shelfLife', label: 'Shelf life' },
    { section: 'Manufacturer' },
    { name: 'mfgName', label: 'Manufacturer name' },
    { name: 'mfgLicense', label: 'Licence / registration no.' },
    { name: 'mfgAddress', label: 'Manufacturer address', type: 'textarea', rows: 2 },
    { name: 'mfgCountry', label: 'Country of origin' },
    { section: 'Product FAQ & merchandising' },
    { name: 'faqs', label: 'Product FAQ', type: 'list', itemLabel: 'question', fields: [{ name: 'q', label: 'Question' }, { name: 'a', label: 'Answer', type: 'textarea', rows: 2 }] },
    { name: 'tags', label: 'Search tags', type: 'tags' },
    { name: 'featured', label: 'Featured on home page', type: 'checkbox' },
    { name: 'bestseller', label: 'Bestseller badge', type: 'checkbox' },
    { name: 'isNew', label: 'New badge', type: 'checkbox' },
    { name: 'isSample', label: 'Sample product (shows placeholder badge)', type: 'checkbox' },
  ],
}

export const categoryConfig = {
  collection: 'categories',
  title: 'Categories',
  singular: 'Category',
  columns: [{ label: 'Name', key: 'name' }, { label: 'Slug', key: 'slug' }, { label: 'Description', key: 'description' }],
  defaults: { name: '', slug: '', description: '' },
  validate: (c) => (!c.name?.trim() ? 'Name is required' : ''),
  schema: [{ name: 'name', label: 'Name', required: true }, { name: 'slug', label: 'URL slug', type: 'slug' }, { name: 'description', label: 'Description', type: 'textarea', wide: true }],
}

export const concernConfig = {
  collection: 'concerns',
  title: 'Concerns',
  singular: 'Concern',
  intro: 'Concerns power "Shop by concern" on the home page and the shop filters.',
  columns: [{ label: 'Name', key: 'name' }, { label: 'Slug', key: 'slug' }, { label: 'Tagline', key: 'short' }],
  defaults: { name: '', slug: '', short: '', icon: 'Leaf' },
  validate: (c) => (!c.name?.trim() ? 'Name is required' : ''),
  schema: [
    { name: 'name', label: 'Name', required: true },
    { name: 'slug', label: 'URL slug', type: 'slug' },
    { name: 'short', label: 'Tagline', type: 'textarea', rows: 2, wide: true, hint: 'Avoid claims that a product treats or cures a condition.' },
    { name: 'icon', label: 'Icon', type: 'select', options: ['Flower2', 'Moon', 'Sparkles', 'Gem', 'Sun', 'Leaf', 'Heart', 'Droplet', 'Activity', 'Brain'] },
  ],
}

export const couponConfig = {
  collection: 'coupons',
  title: 'Coupons',
  singular: 'Coupon',
  columns: [
    { label: 'Code', render: (c) => <code className="font-bold text-plum-900">{c.code}</code> },
    { label: 'Discount', render: (c) => (c.type === 'percent' ? `${c.value}%` : formatMoney(c.value)) },
    { label: 'Min. order', render: (c) => formatMoney(c.minSubtotal || 0) },
    { label: 'Active', render: (c) => yesNo(c.active) },
  ],
  defaults: { code: '', type: 'percent', value: 10, minSubtotal: 0, active: true, description: '' },
  fromForm: (c) => ({ ...c, code: String(c.code || '').toUpperCase().trim() }),
  validate: (c, all) => (!c.code?.trim() ? 'Code is required' : all.some((x) => x.code.toUpperCase() === c.code.toUpperCase().trim() && x.id !== c.id) ? 'This code already exists' : !(Number(c.value) > 0) ? 'Enter a discount value' : c.type === 'percent' && c.value > 90 ? 'Percentage cannot exceed 90' : ''),
  schema: [
    { name: 'code', label: 'Code', required: true },
    { name: 'type', label: 'Type', type: 'select', options: [{ value: 'percent', label: 'Percentage' }, { value: 'flat', label: 'Flat amount (₹)' }] },
    { name: 'value', label: 'Value', type: 'number' },
    { name: 'minSubtotal', label: 'Minimum order (₹)', type: 'number' },
    { name: 'description', label: 'Internal note', wide: true },
    { name: 'active', label: 'Active', type: 'checkbox' },
  ],
}

export const articleConfig = {
  collection: 'articles',
  title: 'Blog articles',
  singular: 'Article',
  columns: [
    { label: 'Title', render: (a) => <span className="font-semibold text-plum-900">{a.title}</span> },
    { label: 'Topic', key: 'category' },
    { label: 'Published', key: 'publishedAt' },
  ],
  defaults: { title: '', slug: '', category: 'pcos', excerpt: '', readMins: 4, publishedAt: new Date().toISOString().slice(0, 10), image: { src: '', alt: '' }, body: [] },
  validate: (a) => (!a.title?.trim() ? 'Title is required' : !a.body?.length ? 'Write the article body' : ''),
  schema: [
    { name: 'title', label: 'Title', required: true },
    { name: 'slug', label: 'URL slug', type: 'slug' },
    { name: 'category', label: 'Topic', type: 'select', options: [{ value: 'pcos', label: 'PCOS' }, { value: 'menstrual-cycle', label: 'Menstrual cycle' }, { value: 'hormonal-health', label: 'Hormonal health' }] },
    { name: 'publishedAt', label: 'Publish date', inputType: 'date' },
    { name: 'readMins', label: 'Reading time (minutes)', type: 'number' },
    { name: 'excerpt', label: 'Summary', type: 'textarea', rows: 2, wide: true },
    { name: 'image', label: 'Cover image', type: 'image' },
    { name: 'body', label: 'Article body', type: 'blocks' },
  ],
}

export const bannerConfig = {
  collection: 'banners',
  title: 'Banners',
  singular: 'Banner',
  intro: 'Slides in the home page hero. Recommended image size 2100 × 900 px (desktop) with the subject centred.',
  columns: [{ label: 'Title', render: (b) => <span className="font-semibold text-plum-900">{b.title}</span> }, { label: 'Image', render: (b) => (b.image?.src ? 'Added' : 'Missing') }, { label: 'Active', render: (b) => yesNo(b.active !== false) }],
  defaults: { eyebrow: '', title: '', subtitle: '', ctaLabel: 'Shop now', ctaTo: '/shop', image: { src: '', alt: '' }, active: true },
  toForm: (b) => ({ ...b, ctaLabel: b.cta?.label, ctaTo: b.cta?.to }),
  fromForm: ({ ctaLabel, ctaTo, ...b }) => ({ ...b, cta: ctaLabel ? { label: ctaLabel, to: ctaTo || '/shop' } : null }),
  validate: (b) => (!b.title?.trim() ? 'Title is required' : b.image?.src && !b.image.alt?.trim() ? 'Add alt text for the image' : ''),
  schema: [
    { name: 'eyebrow', label: 'Small heading' },
    { name: 'title', label: 'Headline', required: true },
    { name: 'subtitle', label: 'Subtitle', type: 'textarea', rows: 2, wide: true },
    { name: 'ctaLabel', label: 'Button label' },
    { name: 'ctaTo', label: 'Button link (e.g. /shop)' },
    { name: 'image', label: 'Banner image', type: 'image' },
    { name: 'active', label: 'Show on site', type: 'checkbox' },
  ],
}

export const faqConfig = {
  collection: 'faqs',
  title: 'FAQ',
  singular: 'Question',
  columns: [{ label: 'Question', key: 'q' }, { label: 'Group', key: 'category' }],
  defaults: { q: '', a: '', category: 'Orders' },
  validate: (f) => (!f.q?.trim() || !f.a?.trim() ? 'Question and answer are required' : ''),
  schema: [
    { name: 'q', label: 'Question', required: true },
    { name: 'category', label: 'Group', type: 'select', options: ['Products', 'Orders', 'Shipping', 'Returns', 'Account'] },
    { name: 'a', label: 'Answer', type: 'textarea', rows: 4, wide: true },
  ],
}
