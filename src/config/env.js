/**
 * Runtime configuration read from Vite environment variables.
 * Only public values belong here: anything prefixed VITE_ ends up in the
 * browser bundle, so never put secrets or passwords in these variables.
 */
const raw = import.meta.env

const trimSlash = (s) => (s || '').replace(/\/+$/, '')

export const env = {
  /** Base path the app is served from, always with a trailing slash. */
  basePath: raw.BASE_URL || '/',
  /** Public site origin (no path, no trailing slash) for canonical and OG tags. */
  siteUrl: trimSlash(raw.VITE_SITE_URL) || (typeof window !== 'undefined' ? window.location.origin : ''),
  /** When true, every service call is answered by the in-browser mock API. */
  useMockApi: String(raw.VITE_USE_MOCK_API ?? 'true') !== 'false',
  /** Phase 2 backend base URL. */
  apiBaseUrl: trimSlash(raw.VITE_API_BASE_URL),
  /** Default WhatsApp number (digits only). Admin settings override it. */
  whatsappNumber: (raw.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, ''),
}

/** Router basename: base path without trailing slash ("" for root). */
export const routerBasename = env.basePath.replace(/\/$/, '')

/** Build a URL to a file in /public that respects the base path. */
export const asset = (path) => env.basePath + String(path).replace(/^\//, '')

/** Absolute public URL for a route, used in SEO tags. */
export const absoluteUrl = (route = '/') =>
  env.siteUrl + routerBasename + (route.startsWith('/') ? route : '/' + route)
