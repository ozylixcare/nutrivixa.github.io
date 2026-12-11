/**
 * Smoke test: opens every page at phone, tablet and desktop sizes and runs
 * the main shopping, account and admin flows against the mock API.
 *
 *   npm run build && npx vite preview --port 4173 &
 *   CHROME_PATH=/path/to/chrome npm run test:e2e
 *
 * Reports console errors, horizontal overflow, overlapping floating UI and
 * failed flow steps. Screenshots go to ./screenshots (git-ignored).
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const BASE = (process.env.BASE_URL || 'http://localhost:4173').replace(/\/$/, '')
const SHOTS = process.env.SHOTS !== '0'
mkdirSync('screenshots', { recursive: true })

const VIEWPORTS = {
  mobile: { width: 390, height: 844, isMobile: true, hasTouch: true },
  tablet: { width: 820, height: 1180, isMobile: true, hasTouch: true },
  desktop: { width: 1440, height: 900 },
}
const PAGES = [
  '/', '/shop', '/shop?concern=pcos-wellness', '/shop?q=zzzz', '/product/ovabloom-inositol-blend', '/product/ironbloom-gentle-iron',
  '/cart', '/wishlist', '/checkout', '/login', '/register', '/forgot-password', '/about', '/blog', '/blog/what-is-pcos',
  '/contact', '/faq', '/shipping-returns', '/privacy-policy', '/terms', '/disclaimer', '/this-does-not-exist', '/admin/login',
]

const results = []
const fail = (where, msg) => results.push({ ok: false, where, msg })
const pass = (where, msg) => results.push({ ok: true, where, msg })

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] })

async function newPage(vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  page.errors = []
  page.on('pageerror', (e) => page.errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && page.errors.push(m.text()))
  return { ctx, page }
}
const rect = (page, sel) => page.locator(sel).first().boundingBox().catch(() => null)
const overlaps = (a, b) => a && b && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

/* ---------- 1. Every page at every size ---------- */
for (const [name, vp] of Object.entries(VIEWPORTS)) {
  const { ctx, page } = await newPage(vp)
  for (const path of PAGES) {
    const where = `${name} ${path}`
    page.errors = []
    const res = await page.goto(BASE + path, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    const status = res?.status()
    if (status >= 400 && path !== '/this-does-not-exist') fail(where, `HTTP ${status}`)
    const h1 = await page.locator('h1').count()
    if (!h1) fail(where, 'no <h1> on page')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    if (overflow > 1) fail(where, `horizontal overflow ${overflow}px`)
    const title = await page.title()
    if (!title || title === 'Nutrivixa') fail(where, `weak title "${title}"`)
    if (name !== 'desktop' && !path.startsWith('/admin')) {
      const chat = await rect(page, 'button[aria-controls="chat-panel"]')
      const nav = await rect(page, 'nav[aria-label="Mobile"] > div')
      if (overlaps(chat, nav)) fail(where, 'chat button overlaps bottom bar')
      if (path.startsWith('/product/')) {
        const bar = await rect(page, 'div.fixed.inset-x-0.z-\\[41\\]')
        if (!bar) fail(where, 'sticky add-to-cart bar missing')
        if (overlaps(chat, bar)) fail(where, 'chat button overlaps sticky add-to-cart')
        if (overlaps(bar, nav)) fail(where, 'sticky bar overlaps bottom bar')
      }
    }
    // A real 404 status is expected for the unknown URL; ignore that one message.
    if (path === '/this-does-not-exist') page.errors = page.errors.filter((e) => !e.includes('404'))
    if (page.errors.length) fail(where, 'console: ' + page.errors.slice(0, 3).join(' | '))
    else pass(where, `ok (${title})`)
    if (SHOTS) await page.screenshot({ path: `screenshots/${name}${path.replace(/[/?=]/g, '_') || '_home'}.png`, fullPage: name !== 'desktop' ? false : false })
  }
  await ctx.close()
}

/* ---------- 2. Shopping flow (mobile) ---------- */
async function step(where, fn) {
  try {
    await fn()
    pass(where, 'ok')
  } catch (e) {
    fail(where, e.message.split('\n')[0])
  }
}
{
  const { ctx, page } = await newPage(VIEWPORTS.mobile)
  const email = `test${Date.now()}@example.com`
  await step('flow: register', async () => {
    await page.goto(BASE + '/register')
    await page.getByLabel('Full name').fill('Test Customer')
    await page.getByLabel('Email').fill(email)
    await page.locator('input[autocomplete="new-password"]').first().fill('testpass123')
    await page.getByLabel('Confirm password').fill('testpass123')
    await page.getByRole('checkbox').check()
    await page.getByRole('button', { name: 'Create account' }).click()
    await page.waitForURL('**/account')
  })
  await step('flow: register validation', async () => {
    const c2 = await browser.newContext()
    const p2 = await c2.newPage()
    await p2.goto(BASE + '/register')
    await p2.getByRole('button', { name: 'Create account' }).click()
    if ((await p2.getByRole('alert').count()) < 3) throw new Error('expected validation errors')
    await c2.close()
  })
  await step('flow: shop search + filter + empty state', async () => {
    await page.goto(BASE + '/shop?q=magnesium')
    await page.getByText('LunaRest Magnesium Drink Mix').first().waitFor()
    await page.goto(BASE + '/shop?q=nothingmatches')
    await page.getByText('No products match').waitFor()
  })
  await step('flow: product tier pricing + add to cart', async () => {
    await page.goto(BASE + '/product/cycleease-comfort-capsules')
    await page.getByRole('button', { name: /Buy 3\+/ }).click()
    await page.getByText('You save').first().waitFor()
    await page.locator('div.fixed.inset-x-0').getByRole('button', { name: /Add to cart/ }).click()
    await page.getByText(/added to your cart/).waitFor()
  })
  await step('flow: wishlist toggle + move to cart', async () => {
    await page.goto(BASE + '/product/glow-within-biotin-gummies')
    await page.getByRole('button', { name: 'Add to wishlist' }).click()
    await page.goto(BASE + '/wishlist')
    await page.getByRole('button', { name: 'Move to cart' }).click()
    await page.getByText(/moved to your cart/).waitFor()
  })
  await step('flow: cart coupon + save for later', async () => {
    await page.goto(BASE + '/cart')
    await page.getByLabel('Coupon code').fill('BADCODE')
    await page.getByRole('button', { name: 'Apply' }).click()
    await page.getByText('This coupon code is not valid').waitFor()
    await page.getByLabel('Coupon code').fill('WELCOME10')
    await page.getByRole('button', { name: 'Apply' }).click()
    await page.getByText('WELCOME10 applied').waitFor()
    await page.getByRole('button', { name: 'Save for later' }).last().click()
    await page.getByText(/Saved for later \(1\)/).waitFor()
    await page.getByRole('button', { name: 'Move to cart' }).click()
  })
  await step('flow: checkout + confirmation', async () => {
    await page.goto(BASE + '/checkout')
    await page.getByRole('button', { name: /Place order/ }).click()
    await page.getByText('Please fix the highlighted fields.').waitFor()
    await page.getByLabel('Mobile number').first().fill('9876543210')
    const addr = page.locator('section', { has: page.getByRole('heading', { name: 'Delivery address' }) })
    await addr.getByLabel('Full name').fill('Test Customer')
    await addr.getByLabel('Mobile number').fill('9876543210')
    await addr.getByLabel(/House/).fill('12 Test Street')
    await addr.getByLabel('City').fill('Mumbai')
    await addr.getByLabel('State').selectOption('Maharashtra')
    await addr.getByLabel('PIN code').fill('400001')
    await page.getByRole('radio', { name: /Express/ }).check()
    await page.getByRole('checkbox', { name: /I agree/ }).check()
    await page.getByRole('button', { name: /Place order/ }).click()
    await page.waitForURL('**/order-confirmation/**')
    await page.getByText(/has been placed/).waitFor()
  })
  await step('flow: order tracking', async () => {
    await page.goto(BASE + '/account/orders')
    await page.getByText('Sample order').first().waitFor()
    await page.getByRole('link', { name: /Delivered/ }).first().click()
    await page.getByRole('heading', { name: 'Tracking' }).waitFor()
  })
  await step('flow: return request with photo', async () => {
    await page.getByRole('link', { name: 'Request a return' }).click()
    await page.getByRole('checkbox').first().check()
    await page.getByLabel('Reason').selectOption('Damaged or leaking product')
    await page.getByLabel('Describe the issue').fill('The seal on the jar was broken when it arrived.')
    await page.getByRole('button', { name: 'Submit request' }).click()
    await page.getByText('Please add at least one photo for this reason').waitFor()
    await page.locator('input[type=file]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') })
    await page.getByRole('checkbox', { name: /I confirm/ }).check()
    await page.getByRole('button', { name: 'Submit request' }).click()
    await page.waitForURL('**/account/returns')
    await page.getByText('Damaged or leaking product').waitFor()
  })
  await step('flow: address book', async () => {
    await page.goto(BASE + '/account/addresses')
    await page.getByText('12 Test Street').first().waitFor()
  })
  await step('flow: chat opens WhatsApp-ready panel', async () => {
    await page.goto(BASE + '/')
    await page.getByRole('button', { name: 'Chat with us' }).click()
    await page.getByText('WhatsApp number not set yet').waitFor()
  })
  await step('flow: mobile menu', async () => {
    await page.getByRole('button', { name: 'Close chat' }).first().click()
    await page.locator('nav[aria-label="Mobile"]').getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('dialog', { name: 'Menu' }).getByText('PCOS Wellness').waitFor()
    await page.keyboard.press('Escape')
  })
  await step('flow: delete account', async () => {
    await page.goto(BASE + '/account/delete')
    await page.getByRole('checkbox', { name: /cannot be undone/ }).check()
    await page.getByLabel(/Type "DELETE"/).fill('DELETE')
    await page.getByRole('button', { name: 'Delete my account' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await page.waitForURL((u) => u.href.replace(/\/$/, '') === BASE)
  })
  await step('flow: logout state after delete', async () => {
    await page.goto(BASE + '/account')
    await page.waitForURL('**/login**')
  })
  if (page.errors.length) fail('flow console', page.errors.slice(0, 3).join(' | '))
  await ctx.close()
}

/* ---------- 3. Admin flow (desktop) ---------- */
{
  const { ctx, page } = await newPage(VIEWPORTS.desktop)
  await step('admin: login', async () => {
    await page.goto(BASE + '/admin')
    await page.waitForURL('**/admin/login')
    await page.getByLabel('Admin ID').fill('admin')
    await page.getByLabel('Password').fill('x')
    await page.getByRole('button', { name: 'Log in' }).click()
    await page.getByRole('heading', { name: 'Dashboard' }).waitFor()
  })
  await step('admin: add category + product with no code changes', async () => {
    await page.goto(BASE + '/admin/categories')
    await page.getByRole('button', { name: 'Add category' }).click()
    await page.getByRole('dialog').getByLabel('Name').fill('Test Category')
    await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click()
    await page.getByRole('cell', { name: 'Test Category', exact: true }).waitFor()
    await page.goto(BASE + '/admin/products')
    await page.getByRole('button', { name: 'Add product' }).click()
    const d = page.getByRole('dialog')
    await d.getByLabel('Product name').fill('Admin Test Product')
    await d.getByLabel('Category').selectOption({ label: 'Test Category' })
    await d.getByLabel('Status').selectOption('active')
    await d.getByLabel('Selling price (₹)').fill('555')
    await d.getByLabel('Stock').fill('9')
    await d.getByRole('button', { name: 'Save' }).click()
    await page.getByRole('cell', { name: 'Admin Test Product', exact: true }).waitFor()
    await page.goto(BASE + '/product/admin-test-product')
    await page.getByRole('heading', { name: 'Admin Test Product' }).waitFor()
  })
  await step('admin: settings WhatsApp number reaches chat', async () => {
    await page.goto(BASE + '/admin/settings')
    await page.getByLabel('WhatsApp number').fill('919999999999')
    await page.getByRole('button', { name: 'Save settings' }).click()
    await page.getByText('Settings saved').waitFor()
    // wa.me is answered locally so the test does not depend on the network
    await ctx.route('https://wa.me/**', (r) => r.fulfill({ status: 200, body: 'ok' }))
    await page.goto(BASE + '/')
    await page.getByRole('button', { name: 'Chat with us' }).click()
    const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('button', { name: 'Where is my order?' }).click()])
    if (!popup.url().includes('919999999999')) throw new Error('WhatsApp link missing number: ' + popup.url())
    await popup.close()
  })
  for (const p of ['orders', 'returns', 'customers', 'reviews', 'inventory', 'variants', 'price-tiers', 'coupons', 'blog', 'banners', 'images', 'faq', 'pages', 'concerns']) {
    await step(`admin: /admin/${p} renders`, async () => {
      page.errors = []
      await page.goto(BASE + '/admin/' + p)
      await page.locator('h1').first().waitFor()
      if (page.errors.length) throw new Error(page.errors[0])
      if (SHOTS && ['orders', 'products', 'inventory'].includes(p)) await page.screenshot({ path: `screenshots/admin_${p}.png` })
    })
  }
  await ctx.close()
}

/* ---------- 4. Reduced motion & keyboard ---------- */
{
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } })
  const page = await ctx.newPage()
  await step('a11y: reduced motion hides slideshow autoplay control', async () => {
    await page.goto(BASE + '/')
    if (await page.getByRole('button', { name: 'Pause slideshow' }).count()) throw new Error('autoplay control shown with reduced motion')
  })
  await step('a11y: skip link is first tab stop', async () => {
    await page.keyboard.press('Tab')
    const t = await page.evaluate(() => document.activeElement?.textContent)
    if (!/Skip to content/.test(t)) throw new Error('first focus: ' + t)
  })
  await ctx.close()
}

await browser.close()
const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed\n`)
for (const f of failed) console.log('FAIL', f.where, '—', f.msg)
process.exit(failed.length ? 1 : 0)
