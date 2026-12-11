import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { Eye, EyeOff, MailCheck } from 'lucide-react'
import { Seo, Button, Input, Checkbox, FormAlert, Logo } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { authService } from '@/services'
import { rules, validate } from '@/utils/validation'

function AuthShell({ title, intro, children, footer }) {
  return (
    <div className="container-x flex justify-center py-10 sm:py-16">
      <div className="neo-lg w-full max-w-md rounded-[2rem] p-6 sm:p-10">
        <div className="mb-6 flex justify-center"><Logo className="h-14" /></div>
        <h1 className="text-center text-3xl">{title}</h1>
        {intro && <p className="mt-2 text-center text-sm text-ink-soft">{intro}</p>}
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-ink-soft">{footer}</div>}
        <p className="mt-6 rounded-xl bg-amber-50 px-3 py-2 text-center text-xs text-amber-900 ring-1 ring-amber-200">Phase 1 demo: sign-in is simulated in this browser. No password is stored or checked.</p>
      </div>
    </div>
  )
}

function PasswordInput(props) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Input type={show ? 'text' : 'password'} inputClassName="pr-12" {...props} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-[38px] rounded-full p-1.5 text-ink-soft hover:text-plum-800">
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}

export function Login() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/account'
  const [v, setV] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ loading: false, error: '' })
  if (user) return <Navigate to={next} replace />

  const submit = async (e) => {
    e.preventDefault()
    const errs = validate(v, { email: [rules.required('Enter your email'), rules.email()], password: [rules.required('Enter your password')] })
    setErrors(errs)
    if (Object.keys(errs).length) return
    setState({ loading: true, error: '' })
    try {
      await login(v.email, v.password)
      navigate(next, { replace: true })
    } catch (err) {
      setState({ loading: false, error: err.message })
    }
  }
  return (
    <AuthShell title="Welcome back" intro="Log in to track orders and use saved addresses." footer={<>New to Nutrivixa? <Link to={`/register${next !== '/account' ? `?next=${next}` : ''}`} className="font-bold text-berry-700 hover:underline">Create an account</Link></>}>
      <Seo title="Log in" noindex />
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input label="Email" type="email" autoComplete="email" required value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} error={errors.email} />
        <PasswordInput label="Password" autoComplete="current-password" required value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} error={errors.password} />
        <div className="text-right"><Link to="/forgot-password" className="text-sm font-semibold text-berry-700 hover:underline">Forgot password?</Link></div>
        <FormAlert>{state.error}</FormAlert>
        <Button type="submit" size="lg" className="w-full" loading={state.loading}>Log in</Button>
      </form>
    </AuthShell>
  )
}

export function Register() {
  const { register, user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/account'
  const [v, setV] = useState({ name: '', email: '', phone: '', password: '', confirm: '', terms: false })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ loading: false, error: '' })
  if (user) return <Navigate to={next} replace />
  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const errs = validate(v, {
      name: [rules.required('Enter your name')],
      email: [rules.required('Enter your email'), rules.email()],
      phone: [rules.phone()],
      password: [rules.required('Create a password'), rules.minLength(8, 'Use at least 8 characters'), (p) => (/\d/.test(p) && /[a-zA-Z]/.test(p) ? '' : 'Use letters and at least one number')],
      confirm: [rules.match((all) => all.password, 'Passwords do not match')],
      terms: [rules.checked('Please accept the terms and privacy policy')],
    })
    setErrors(errs)
    if (Object.keys(errs).length) return
    setState({ loading: true, error: '' })
    try {
      await register({ name: v.name, email: v.email, phone: v.phone, password: v.password })
      navigate(next, { replace: true })
    } catch (err) {
      setState({ loading: false, error: err.message })
    }
  }
  return (
    <AuthShell title="Create your account" intro="Save addresses, track orders and request returns." footer={<>Already have an account? <Link to="/login" className="font-bold text-berry-700 hover:underline">Log in</Link></>}>
      <Seo title="Create account" noindex />
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input label="Full name" autoComplete="name" required value={v.name} onChange={set('name')} error={errors.name} />
        <Input label="Email" type="email" autoComplete="email" required value={v.email} onChange={set('email')} error={errors.email} />
        <Input label="Mobile number (optional)" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} error={errors.phone} />
        <PasswordInput label="Password" autoComplete="new-password" required value={v.password} onChange={set('password')} error={errors.password} hint="At least 8 characters with letters and a number" />
        <PasswordInput label="Confirm password" autoComplete="new-password" required value={v.confirm} onChange={set('confirm')} error={errors.confirm} />
        <Checkbox checked={v.terms} onChange={set('terms')} error={errors.terms} label={<>I agree to the <Link to="/terms" className="font-semibold text-berry-700 underline">Terms</Link> and <Link to="/privacy-policy" className="font-semibold text-berry-700 underline">Privacy Policy</Link>.</>} />
        <FormAlert>{state.error}</FormAlert>
        <Button type="submit" size="lg" className="w-full" loading={state.loading}>Create account</Button>
      </form>
    </AuthShell>
  )
}

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [state, setState] = useState({ loading: false, sent: false })
  const submit = async (e) => {
    e.preventDefault()
    const errs = validate({ email }, { email: [rules.required('Enter your email'), rules.email()] })
    setError(errs.email || '')
    if (errs.email) return
    setState({ loading: true, sent: false })
    await authService.forgotPassword(email).catch(() => {})
    // Always show the same message so the form doesn't reveal which emails exist.
    setState({ loading: false, sent: true })
  }
  return (
    <AuthShell title="Reset your password" intro="Enter your email and we'll send you a reset link." footer={<Link to="/login" className="font-bold text-berry-700 hover:underline">Back to log in</Link>}>
      <Seo title="Forgot password" noindex />
      {state.sent ? (
        <div className="text-center">
          <MailCheck className="mx-auto size-12 text-leaf-600" aria-hidden />
          <p className="mt-3 text-ink-soft" role="status">If an account exists for <strong className="text-ink">{email}</strong>, a reset link is on its way. (Phase 1 demo: no email is sent.)</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Input label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <Button type="submit" size="lg" className="w-full" loading={state.loading}>Send reset link</Button>
        </form>
      )}
    </AuthShell>
  )
}
