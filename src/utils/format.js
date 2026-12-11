import { BRAND } from '@/config/brand'

const money = new Intl.NumberFormat(BRAND.locale, {
  style: 'currency',
  currency: BRAND.currency,
  maximumFractionDigits: 0,
})

/** ₹1,299 */
export const formatMoney = (n) => money.format(Math.round(Number(n) || 0))

/** 12 Dec 2026 */
export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString(BRAND.locale, { day: 'numeric', month: 'short', year: 'numeric' }) : ''

export const formatDateTime = (iso) =>
  iso ? new Date(iso).toLocaleString(BRAND.locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''

export const pluralize = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`

export const slugify = (s) =>
  String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export const cx = (...c) => c.filter(Boolean).join(' ')
