import { Link } from 'react-router'
import { asset } from '@/config/env'
import { BRAND } from '@/config/brand'
import { cx } from '@/utils/format'

/** Full transparent Nutrivixa Healthcare logo, linked home. */
export function Logo({ className, linked = true }) {
  const img = (
    <img
      src={asset(BRAND.logo)}
      alt="Nutrivixa Healthcare"
      width="600"
      height="275"
      className={cx('h-10 w-auto sm:h-12', className)}
      decoding="async"
    />
  )
  return linked ? (
    <Link to="/" aria-label="Nutrivixa Healthcare home" className="inline-flex shrink-0 items-center">
      {img}
    </Link>
  ) : img
}

/** The figure-and-leaves mark from the logo, for icons and loaders. */
export function LogoMark({ className, alt = '' }) {
  return <img src={asset(BRAND.mark)} alt={alt} width="256" height="256" className={className} decoding="async" />
}
