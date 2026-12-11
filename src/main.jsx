import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bodoni-moda'
import '@fontsource-variable/hanken-grotesk'
import './styles/index.css'
import App from './App'

// Enables scroll-reveal styles only when JavaScript runs.
document.documentElement.classList.add('js')

// The build writes per-route SEO tags into the static HTML for crawlers.
// React renders its own per page, so remove the static copies first.
document.querySelectorAll('[data-static-seo]').forEach((el) => el.remove())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Remove the inline boot loader once React has painted.
requestAnimationFrame(() => document.getElementById('boot-loader')?.remove())
