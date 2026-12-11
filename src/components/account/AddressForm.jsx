import { Input, Select, Checkbox } from '@/components/ui'
import { rules, validate } from '@/utils/validation'

export const INDIAN_STATES = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal']

export const emptyAddress = { name: '', phone: '', line1: '', line2: '', landmark: '', city: '', state: '', pincode: '', isDefault: false }

export const validateAddress = (a) =>
  validate(a, {
    name: [rules.required('Enter the recipient name')],
    phone: [rules.required('Enter a mobile number'), rules.phone()],
    line1: [rules.required('Enter house / flat and street')],
    city: [rules.required('Enter the city')],
    state: [rules.required('Choose a state')],
    pincode: [rules.required('Enter the PIN code'), rules.pincode()],
  })

/** Controlled address fields. `errors` comes from validateAddress. */
export function AddressFields({ value, onChange, errors = {}, showDefault }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label="Full name" required autoComplete="name" value={value.name} onChange={set('name')} error={errors.name} />
      <Input label="Mobile number" required type="tel" inputMode="tel" autoComplete="tel" value={value.phone} onChange={set('phone')} error={errors.phone} />
      <Input label="House / flat, building, street" required autoComplete="address-line1" className="sm:col-span-2" value={value.line1} onChange={set('line1')} error={errors.line1} />
      <Input label="Area, locality (optional)" autoComplete="address-line2" value={value.line2} onChange={set('line2')} />
      <Input label="Landmark (optional)" value={value.landmark} onChange={set('landmark')} />
      <Input label="City" required autoComplete="address-level2" value={value.city} onChange={set('city')} error={errors.city} />
      <Select label="State" required autoComplete="address-level1" value={value.state} onChange={set('state')} error={errors.state} placeholder="Choose a state" options={INDIAN_STATES} />
      <Input label="PIN code" required inputMode="numeric" autoComplete="postal-code" maxLength={6} value={value.pincode} onChange={set('pincode')} error={errors.pincode} />
      {showDefault && <Checkbox className="sm:col-span-2 self-center" label="Make this my default address" checked={!!value.isDefault} onChange={set('isDefault')} />}
    </div>
  )
}

export function formatAddress(a) {
  return [a.line1, a.line2, a.landmark, a.city, a.state && `${a.state} ${a.pincode}`].filter(Boolean).join(', ')
}
