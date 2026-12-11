/**
 * The ONE place the app talks to a backend.
 * - Mock mode (VITE_USE_MOCK_API=true): requests are answered in the browser
 *   by services/mock/server.js.
 * - API mode: the same paths are sent to VITE_API_BASE_URL with fetch.
 * Pages never call fetch directly; they use the domain services in
 * services/index.js, so switching to the real API needs no page changes.
 */
import { env } from '@/config/env'

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

const toQueryString = (query) => {
  const qs = new URLSearchParams()
  Object.entries(query || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, v)
  })
  const s = qs.toString()
  return s ? `?${s}` : ''
}

let mockModule = null

export async function request(method, path, { query, body } = {}) {
  if (env.useMockApi) {
    // Loaded lazily so the mock code is not in the bundle's critical path.
    mockModule ||= await import('./mock/server.js')
    try {
      return await mockModule.handleMock(method, path, { query, body })
    } catch (e) {
      throw new ApiError(e.status || 500, e.message || 'Something went wrong', e.details)
    }
  }

  // Phase 2: real API. Auth uses an httpOnly session cookie set by the server,
  // so no token is stored in JavaScript.
  let res
  try {
    res = await fetch(env.apiBaseUrl + path + toQueryString(query), {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Network error. Please check your connection and try again.')
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.message || `Request failed (${res.status})`, data?.details)
  return data
}

export const api = {
  get: (path, query) => request('GET', path, { query }),
  post: (path, body) => request('POST', path, { body }),
  put: (path, body) => request('PUT', path, { body }),
  patch: (path, body) => request('PATCH', path, { body }),
  del: (path) => request('DELETE', path),
}
