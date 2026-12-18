import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/manrope'
import './styles/index.css'
import App from './App'
import { env } from '@/config/env'

// Enables scroll-reveal styles only when JavaScript runs.
document.documentElement.classList.add('js')

// The build writes per-route SEO tags into the static HTML for crawlers.
// React renders its own per page, so remove the static copies first.
document.querySelectorAll('[data-static-seo]').forEach((el) => el.remove())

// Old bookmarks open the one back office on its own origin. Never carry
// parameters, fragments or a return URL from a storefront link.
const path = window.location.pathname
const route = path.startsWith(env.basePath) ? path.slice(env.basePath.length) : ''
if (/^admin(?:\.html)?(?:\/|$)/i.test(route)) {
  window.location.replace('https://nutrivixa-backend.onrender.com/admin/')
} else {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

// Remove the inline boot loader once React has painted.
requestAnimationFrame(() => document.getElementById('boot-loader')?.remove())

// Keep the browser's "install app" prompt so the menu can offer it later.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  window.__nvInstallPrompt = e
  window.dispatchEvent(new Event('nv-installable'))
})
