import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/app/providers/AuthProvider'
import { LuArrowUpRight, LuEye, LuEyeOff, LuShieldAlert } from '@/shared/ui'
import { AuthLayout } from './AuthLayout'

const MIN_PASSWORD = 8
const input = 'mt-0.5 block w-full bg-transparent pb-2.5 text-[17px] outline-none caret-[var(--accent)]'
const cell = 'm-1 block rounded-[8px] border border-transparent px-4 pt-2.5 focus-within:border-[var(--accent)]'

export default function RegisterPage() {
  const { register } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()
  const ready = !!fullName.trim() && !!email.trim() && password.length >= MIN_PASSWORD

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!ready || submitting) return
    setSubmitting(true); setError(undefined)
    try {
      // On success RedirectIfAuthenticated leaves this route.
      await register({ fullName: fullName.trim(), email: email.trim(), password })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos crear tu cuenta.')
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      {error && (
        <div className="toast2 mb-3 mr-10 in" role="alert">
          <LuShieldAlert className="mt-0.5 size-4 text-danger" />
          <p className="flex-1 text-[13px] leading-tight">{error}</p>
        </div>
      )}
      <form noValidate onSubmit={submit} aria-busy={submitting || undefined}>
        <div className="cell overflow-hidden rounded-[6px_22px_22px_22px]">
          <label className={cell}><span className="meta">01 · Nombre</span>
            <input autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={submitting} className={input} />
          </label>
          <label className={cell}><span className="meta">02 · Correo</span>
            <input type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} disabled={submitting} className={input} />
          </label>
          <div className={`${cell} !flex items-end gap-2`}>
            <label className="flex-1"><span className="meta">03 · Contraseña · mínimo {MIN_PASSWORD}</span>
              <input type={show ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={submitting} className={input} />
            </label>
            <button type="button" onClick={() => setShow((v) => !v)} className="tap -mr-2 grid place-items-center text-muted" aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
              {show ? <LuEyeOff className="size-5" /> : <LuEye className="size-5" />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={!ready || submitting} className="fab2 press mt-3 flex h-[56px] w-full items-center justify-between rounded-[16px_16px_16px_6px] px-5 text-[16px] font-semibold disabled:opacity-60">
          {submitting ? 'Creando…' : 'Crear mi cuenta'}<LuArrowUpRight className="size-5" />
        </button>
      </form>
      <Link to="/login" className="press tap mt-2 grid place-items-center text-[14px] text-muted">
        <span>¿Ya tienes cuenta? <span className="font-medium text-mint">Entra</span></span>
      </Link>
    </AuthLayout>
  )
}
