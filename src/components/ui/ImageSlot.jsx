import { useState } from 'react'
import { ImageIcon } from 'lucide-react'
import { asset } from '@/config/env'
import { BRAND } from '@/config/brand'
import { cx } from '@/utils/format'

const RATIOS = { square: 'aspect-square', portrait: 'aspect-[4/5]', landscape: 'aspect-[4/3]', wide: 'aspect-[16/9]', banner: 'aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]', card: 'aspect-[3/2]' }

/**
 * Every image on the site goes through this component.
 * - Fixed aspect ratio so the layout never jumps.
 * - Lazy loading (except when `priority`).
 * - `image` = { src, alt } comes from the admin panel; alt text is editable there.
 * - With no src (Phase 1) it renders an elegant branded placeholder.
 */
export function ImageSlot({ image, ratio = 'square', priority = false, className, label, sizes, rounded = 'rounded-3xl' }) {
  const [failed, setFailed] = useState(false)
  const src = image?.src
  const alt = image?.alt || ''
  return (
    <div className={cx('relative overflow-hidden', RATIOS[ratio] || ratio, rounded, className)}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          sizes={sizes}
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <div role="img" aria-label={alt || 'Image coming soon'} className="absolute inset-0 grid place-items-center bg-gradient-to-br from-plum-50 via-surface-raised to-leaf-50">
          <div className="absolute inset-0 opacity-60 [background:radial-gradient(circle_at_20%_20%,rgb(167_34_115/0.10),transparent_45%),radial-gradient(circle_at_80%_80%,rgb(100_132_57/0.14),transparent_50%)]" aria-hidden />
          <img src={asset(BRAND.mark)} alt="" aria-hidden className="relative w-1/3 max-w-[140px] opacity-25" loading="lazy" />
          {label !== false && (
            <span className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold text-plum-700 backdrop-blur">
              <ImageIcon className="size-3.5" aria-hidden /> {label || 'Image coming soon'}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
