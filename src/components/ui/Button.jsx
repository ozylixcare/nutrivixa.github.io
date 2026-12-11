import { Link } from 'react-router'
import { Loader2 } from 'lucide-react'
import { cx } from '@/utils/format'

const variants = {
  // Raised, tactile plum button with a soft press-in on click
  // Solid, tactile buttons: a soft lift on hover, a gentle press on click
  primary:
    'text-white bg-aubergine shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_8px_20px_-8px_rgb(63_10_43/0.55)] hover:bg-plum-700 hover:-translate-y-px active:translate-y-0 active:shadow-[inset_0_2px_6px_rgb(0_0_0/0.3)]',
  accent:
    'text-white bg-berry-600 shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_8px_20px_-8px_rgb(158_28_114/0.55)] hover:bg-berry-700 hover:-translate-y-px active:translate-y-0 active:shadow-[inset_0_2px_6px_rgb(0_0_0/0.3)]',
  leaf:
    'text-white bg-leaf-600 shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_8px_20px_-8px_rgb(62_94_44/0.5)] hover:bg-leaf-700 hover:-translate-y-px active:translate-y-0',
  secondary: 'bg-white text-aubergine ring-1 ring-line shadow-[0_1px_2px_rgb(63_10_43/0.05)] hover:ring-plum-300 active:bg-mist',
  outline: 'ring-1 ring-aubergine/30 text-aubergine hover:ring-aubergine hover:bg-white',
  ghost: 'text-aubergine hover:bg-mist',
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
        active ? 'bg-mist text-berry-600 ring-1 ring-berry-300' : 'bg-white text-aubergine ring-1 ring-line hover:ring-plum-300 hover:text-berry-600 active:bg-mist',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
