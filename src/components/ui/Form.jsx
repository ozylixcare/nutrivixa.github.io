import { useId } from 'react'
import { cx } from '@/utils/format'

const fieldBase =
  'w-full rounded-2xl neo-in px-4 text-[15px] text-ink placeholder:text-ink-soft/60 outline-none transition focus:ring-2 focus:ring-berry-400/70 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-500/70'

/** Label + control + hint/error, wired with ids for accessibility. */
function Field({ id, label, hint, error, required, children, className }) {
  return (
    <div className={cx('space-y-1.5', className)}>
      {label && (
        <label htmlFor={id} className="block text-sm font-semibold text-plum-800">
          {label} {required && <span className="text-berry-600" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-err`} className="text-sm font-medium text-red-700" role="alert">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-ink-soft">{hint}</p>
      ) : null}
    </div>
  )
}

const describedBy = (id, error, hint) => (error ? `${id}-err` : hint ? `${id}-hint` : undefined)

export function Input({ label, hint, error, required, className, inputClassName, id: idProp, ...rest }) {
  const auto = useId()
  const id = idProp || auto
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <input id={id} required={required} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} className={cx(fieldBase, 'h-12', inputClassName)} {...rest} />
    </Field>
  )
}

export function Textarea({ label, hint, error, required, className, rows = 4, id: idProp, ...rest }) {
  const auto = useId()
  const id = idProp || auto
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea id={id} rows={rows} required={required} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} className={cx(fieldBase, 'py-3')} {...rest} />
    </Field>
  )
}

export function Select({ label, hint, error, required, className, options = [], placeholder, id: idProp, ...rest }) {
  const auto = useId()
  const id = idProp || auto
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <select id={id} required={required} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} className={cx(fieldBase, 'h-12 appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%235a0c3c%27 stroke-width=%272%27%3E%3Cpath d=%27m4 6 4 4 4-4%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10')} {...rest}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)).map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </Field>
  )
}

export function Checkbox({ label, error, className, id: idProp, ...rest }) {
  const auto = useId()
  const id = idProp || auto
  return (
    <div className={className}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm text-ink">
        <input id={id} type="checkbox" aria-invalid={!!error} className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-plum-700" {...rest} />
        <span>{label}</span>
      </label>
      {error && <p className="mt-1 text-sm font-medium text-red-700" role="alert">{error}</p>}
    </div>
  )
}

/** Large selectable card used for addresses, delivery and payment methods. */
export function RadioCard({ name, value, checked, onChange, title, children, disabled }) {
  return (
    <label className={cx('flex cursor-pointer items-start gap-3 rounded-2xl p-4 transition', checked ? 'neo-in ring-2 ring-berry-400/60' : 'neo-sm hover:ring-1 hover:ring-plum-200', disabled && 'opacity-50')}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} disabled={disabled} className="mt-1 size-4 accent-plum-700" />
      <span className="flex-1 text-sm">
        <span className="block font-semibold text-plum-800">{title}</span>
        {children && <span className="mt-0.5 block text-ink-soft">{children}</span>}
      </span>
    </label>
  )
}

/** Form-level alert box (errors from the server, success notes). */
export function FormAlert({ type = 'error', children }) {
  if (!children) return null
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={cx('rounded-2xl px-4 py-3 text-sm font-medium', type === 'error' ? 'bg-red-50 text-red-800 ring-1 ring-red-200' : 'bg-leaf-50 text-leaf-800 ring-1 ring-leaf-200')}>
      {children}
    </div>
  )
}
