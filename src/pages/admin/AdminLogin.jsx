import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ShieldCheck } from 'lucide-react'
import { Seo, Logo, Input, Button, FormAlert } from '@/components/ui'
import { adminService } from '@/services'
import { rules, validate } from '@/utils/validation'
import { isAdmin } from './AdminLayout'

/**
 * Admin login: admin ID + password only (no 2FA for now).
 * Phase 1: any non-empty values are accepted (mock).
 * Phase 2: the backend compares them with ADMIN_ID / ADMIN_PASSWORD_HASH
 * environment variables set in Render and issues an httpOnly session cookie.
 * Credentials are never stored in this code or the repository.
 */
export default function AdminLogin() {
  const navigate = useNavigate()
  const [v, setV] = useState({ adminId: '', password: '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ loading: false, error: '' })
  if (isAdmin()) return <Navigate to="/admin" replace />
  const submit = async (e) => {
    e.preventDefault()
    const errs = validate(v, { adminId: [rules.required('Enter your admin ID')], password: [rules.required('Enter your password')] })
    setErrors(errs)
    if (Object.keys(errs).length) return
    setState({ loading: true, error: '' })
    try {
      await adminService.login(v.adminId, v.password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setState({ loading: false, error: err.message })
    }
  }
  return (
    <div className="grid min-h-dvh place-items-center p-4">
      <Seo title="Admin login" noindex />
      <div className="neo-lg w-full max-w-sm rounded-[2rem] p-8">
        <div className="flex justify-center"><Logo className="h-14" linked={false} /></div>
        <h1 className="mt-6 flex items-center justify-center gap-2 text-2xl"><ShieldCheck className="size-6 text-berry-600" aria-hidden /> Admin login</h1>
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <Input label="Admin ID" autoComplete="username" value={v.adminId} onChange={(e) => setV({ ...v, adminId: e.target.value })} error={errors.adminId} />
          <Input label="Password" type="password" autoComplete="current-password" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} error={errors.password} />
          <FormAlert>{state.error}</FormAlert>
          <Button type="submit" className="w-full" loading={state.loading}>Log in</Button>
        </form>
        <p className="mt-5 rounded-xl bg-amber-50 px-3 py-2 text-center text-xs text-amber-900 ring-1 ring-amber-200">Phase 1 preview: any admin ID and password open the panel. Real credentials are checked on the server in Phase 2.</p>
      </div>
    </div>
  )
}
