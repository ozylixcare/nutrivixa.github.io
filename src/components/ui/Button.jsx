import { Link } from 'react-router'
import { Loader2 } from 'lucide-react'
import { cx } from '@/utils/format'

const variants = {
  // Raised, tactile plum button with a soft press-in on click
  primary:
    'text-white bg-gradient-to-br from-plum-600 to-plum-800 shadow-[6px_6px_16px_rgb(90_12_60/0.28),-4px_-4px_12px_rgb(255_255_255/0.9)] hover:from-plum-500 hover:to-plum-700 active:shadow-[inset_3px_3px_8px_rgb(0_0_0/0.25)]',
  accent:
    'text-white bg-gradient-to-br from-berry-500 to-berry-700 shadow-[6px_6px_16px_rgb(158_28_114/0.28),-4px_-4px_12px_rgb(255_255_255/0.9)] hover:from-berry-400 hover:to-berry-600 active:shadow-[inset_3px_3px_8px_rgb(0_0_0/0.25)]',
  leaf:
    'text-white bg-gradient-to-br from-leaf-500 to-leaf-700 shadow-[6px_6px_16px_rgb(62_94_44/0.25),-4px_-4px_12px_rgb(255_255_255/0.9)] hover:from-leaf-400 hover:to-leaf-600 active:shadow-[inset_3px_3px_8px_rgb(0_0_0/0.25)]',
  secondary: 'neo-sm text-plum-800 hover:text-berry-700 active:shadow-[var(--shadow-neo-in)]',
  outline: 'border-2 border-plum-300 text-plum-800 hover:border-plum-500 hover:bg-plum-50',
  ghost: 'text-plum-800 hover:bg-plum-100/70',
  danger: 'text-white bg-red-700 hover:bg-red-800 shadow-[4px_4px_12px_rgb(185_28_28/0.25)]',
}
const sizes = {
  sm: 'h-9 px-4 text-sm gap-1.5',
  md: 'h-11 px-5 text-[15px] gap-2',
  lg: 'h-13 px-7 text-base gap-2.5',
  icon: 'size-11',
  'icon-sm': 'size-9',
}

/**
 * Button that renders a <Link> when `to` is set, <a> for `href`,
 * otherwise <button>. Shows a spinner and disables itself while `loading`.
 */
export function Button({ variant = 'primary', size = 'md', to, href, loading, disabled, className, children, ...rest }) {
  const cls = cx(
    'inline-flex select-none items-center justify-center rounded-full font-semibold tracking-wide transition-all duration-200 disabled:opacity-55 aria-disabled:opacity-55 aria-disabled:pointer-events-none',
    variants[variant],
    sizes[size],
    className,
  )
  const content = (
    <>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </>
  )
  if (to) return <Link to={to} className={cls} aria-disabled={disabled || undefined} {...rest}>{content}</Link>
  if (href) return <a href={href} className={cls} {...rest}>{content}</a>
  return (
    <button type="button" className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  )
}

/** Round neomorphic icon button; `label` is required for screen readers. */
export function IconButton({ label, className, active, children, size = 'md', ...rest }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'relative inline-flex shrink-0 items-center justify-center rounded-full transition-all duration-200',
        size === 'sm' ? 'size-9' : 'size-11',
        active ? 'neo-in text-berry-600' : 'neo-sm text-plum-700 hover:text-berry-600 active:shadow-[var(--shadow-neo-in)]',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
