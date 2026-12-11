/**
 * Post-build step for static hosting (GitHub Pages, Render static sites).
 *
 * 1. Writes dist/<route>/index.html for every known route, each with its own
 *    <title>, description, canonical and Open Graph tags. Direct links and
 *    refreshes then return a real page (HTTP 200) with correct SEO tags,
 *    even before JavaScript runs.
 * 2. Writes dist/404.html (the SPA shell) so unknown or newly added URLs
 *    still load the app, which then shows the route or its 404 page.
 * 3. Writes sitemap.xml and robots.txt using VITE_SITE_URL.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'
import { products, articles } from '../src/services/mock/data.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const env = loadEnv(process.env.NODE_ENV === 'development' ? 'development' : 'production', root, '')
let base = env.VITE_BASE_PATH || '/'
if (!base.startsWith('/')) base = '/' + base
if (!base.endsWith('/')) base += '/'
const siteUrl = (env.VITE_SITE_URL || 'http://localhost:4173').replace(/\/+$/, '')
const absolute = (route) => siteUrl + base.replace(/\/$/, '') + route
const BRAND = 'Nutrivixa'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** route, title, description, indexable */
const routes = [
  ['/', `${BRAND} — Women's Health & Hormonal Wellness`, "Thoughtfully formulated supplements for women's hormonal health, the menstrual cycle, PCOS wellness and everyday wellbeing.", true, '1.0'],
  ['/shop', `Shop | ${BRAND}`, "Browse the full Nutrivixa range of women's health supplements, drink mixes, gummies and herbal teas.", true, '0.9'],
  ['/about', `About us | ${BRAND}`, "The story, mission and values behind Nutrivixa, a women's health brand focused on hormonal health and everyday wellness.", true, '0.6'],
  ['/blog', `Health journal | ${BRAND}`, 'Plain-language articles on PCOS, the menstrual cycle and hormonal health from the Nutrivixa health journal.', true, '0.7'],
  ['/contact', `Contact us | ${BRAND}`, 'Questions about an order or a product? Contact the Nutrivixa care team by message, email or WhatsApp.', true, '0.5'],
  ['/faq', `Frequently asked questions | ${BRAND}`, 'Answers to common questions about Nutrivixa products, orders, shipping, returns and your account.', true, '0.5'],
  ['/shipping-returns', `Shipping & Returns | ${BRAND}`, 'How Nutrivixa ships orders, delivery timelines, and how to request a return or refund.', true, '0.3'],
  ['/privacy-policy', `Privacy Policy | ${BRAND}`, 'How Nutrivixa collects, uses and protects your personal information.', true, '0.3'],
  ['/terms', `Terms & Conditions | ${BRAND}`, 'The terms that apply when you use the Nutrivixa website and buy our products.', true, '0.3'],
  ['/disclaimer', `Disclaimer | ${BRAND}`, 'Important health and information disclaimer for the Nutrivixa website and products.', true, '0.3'],
  ...products.filter((p) => p.status !== 'draft').map((p) => [`/product/${p.slug}`, `${p.name} | ${BRAND}`, p.short, true, '0.8']),
  ...articles.map((a) => [`/blog/${a.slug}`, `${a.title} | ${BRAND}`, a.excerpt, true, '0.6']),
  // App pages: served as real pages but kept out of search results
  ...[
    '/cart', '/wishlist', '/checkout', '/login', '/register', '/forgot-password',
    '/account', '/account/addresses', '/account/orders', '/account/returns', '/account/returns/new', '/account/wishlist', '/account/delete',
    '/admin', '/admin/login',
    ...['products', 'categories', 'concerns', 'variants', 'price-tiers', 'inventory', 'orders', 'returns', 'customers', 'reviews', 'coupons', 'blog', 'banners', 'images', 'faq', 'pages', 'settings'].map((p) => `/admin/${p}`),
  ].map((r) => [r, `${BRAND}`, "Nutrivixa women's health store.", false]),
]

const shell = readFileSync(join(dist, 'index.html'), 'utf8')
const seoBlock = /<!--SEO-->[\s\S]*?<!--\/SEO-->/

function page(route, title, description, indexable) {
  const url = absolute(route === '/' ? '/' : route)
  const img = siteUrl + base + 'brand/og-image.jpg'
  const tags = [
    `<title data-static-seo>${esc(title)}</title>`,
    `<meta data-static-seo name="description" content="${esc(description)}" />`,
    `<link data-static-seo rel="canonical" href="${esc(url)}" />`,
    indexable ? '' : '<meta data-static-seo name="robots" content="noindex,nofollow" />',
    `<meta data-static-seo property="og:site_name" content="${BRAND}" />`,
    `<meta data-static-seo property="og:type" content="${route.startsWith('/product/') ? 'product' : route.startsWith('/blog/') ? 'article' : 'website'}" />`,
    `<meta data-static-seo property="og:title" content="${esc(title)}" />`,
    `<meta data-static-seo property="og:description" content="${esc(description)}" />`,
    `<meta data-static-seo property="og:url" content="${esc(url)}" />`,
    `<meta data-static-seo property="og:image" content="${esc(img)}" />`,
    '<meta data-static-seo name="twitter:card" content="summary_large_image" />',
  ].filter(Boolean).join('\n    ')
  return shell.replace(seoBlock, tags)
}

let count = 0
for (const [route, title, description, indexable] of routes) {
  const file = route === '/' ? join(dist, 'index.html') : join(dist, route, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, page(route, title, description, indexable))
  count++
}
// SPA fallback for any other URL (GitHub Pages serves 404.html)
writeFileSync(join(dist, '404.html'), page('/404', `Page not found | ${BRAND}`, 'This page could not be found.', false))

// Shop-by-concern URLs use query strings, so only canonical pages go in the sitemap.
const today = new Date().toISOString().slice(0, 10)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .filter((r) => r[3])
  .map(([route, , , , priority]) => `  <url><loc>${esc(absolute(route))}</loc><lastmod>${today}</lastmod><priority>${priority}</priority></url>`)
  .join('\n')}
</urlset>
`
writeFileSync(join(dist, 'sitemap.xml'), sitemap)
writeFileSync(
  join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: ${base}admin\nDisallow: ${base}account\nDisallow: ${base}checkout\nDisallow: ${base}cart\n\nSitemap: ${absolute('/sitemap.xml')}\n`,
)
// Tell GitHub Pages not to run Jekyll on the output.
writeFileSync(join(dist, '.nojekyll'), '')

console.log(`postbuild: ${count} route pages, 404.html, sitemap.xml (${routes.filter((r) => r[3]).length} URLs), robots.txt  [base ${base}, site ${siteUrl}]`)
