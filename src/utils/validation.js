/**
 * Small, dependency-free form validation. Each rule returns an error
 * message string or '' when valid.
 */
export const rules = {
  required: (msg = 'This field is required') => (v) => (v == null || String(v).trim() === '' ? msg : ''),
  email: (msg = 'Enter a valid email address') => (v) => (!v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : msg),
  phone: (msg = 'Enter a valid 10-digit mobile number') => (v) =>
    !v || /^(\+?91[\s-]?)?[6-9]\d{9}$/.test(String(v).replace(/\s/g, '')) ? '' : msg,
  pincode: (msg = 'Enter a valid 6-digit PIN code') => (v) => (!v || /^[1-9]\d{5}$/.test(v) ? '' : msg),
  minLength: (n, msg) => (v) => (!v || String(v).length >= n ? '' : msg || `Must be at least ${n} characters`),
  match: (getOther, msg = 'Values do not match') => (v, all) => (v === getOther(all) ? '' : msg),
  checked: (msg = 'Please confirm to continue') => (v) => (v ? '' : msg),
  number: (msg = 'Enter a number') => (v) => (v === '' || v == null || !isNaN(Number(v)) ? '' : msg),
}

/** Validate values against a schema { field: [rule, ...] }. */
export function validate(values, schema) {
  const errors = {}
  for (const [field, list] of Object.entries(schema)) {
    for (const rule of list) {
      const msg = rule(values[field], values)
      if (msg) {
        errors[field] = msg
        break
      }
    }
  }
  return errors
}
