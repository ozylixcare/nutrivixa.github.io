import { useLocation } from 'react-router'
import { absoluteUrl, asset, env } from '@/config/env'
import { BRAND } from '@/config/brand'

/**
 * Per-page <title>, description, canonical and Open Graph tags.
 * React 19 hoists these elements into <head>. The build step also writes
 * static versions into each route's HTML so crawlers see them without JS.
 */
export function Seo({ title, description, image, type = 'website', noindex, jsonLd }) {
  const { pathname } = useLocation()
  const fullTitle = title ? `${title} | ${BRAND.name}` : `${BRAND.name} — Women's Health & Hormonal Wellness`
  const desc = description || BRAND.tagline
  const url = absoluteUrl(pathname)
  const img = image || env.siteUrl + asset('brand/og-image.jpg')
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}
      <meta property="og:site_name" content={BRAND.name} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
      {jsonLd && (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />
      ))}
    </>
  )
}
