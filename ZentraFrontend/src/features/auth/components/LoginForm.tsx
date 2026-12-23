import { useId, useState, type FormEvent } from 'react'
import { cn, LuArrowUpRight, LuEye, LuEyeOff, LuFingerprint, LuShieldAlert, LuShieldCheck } from '@/shared/ui'

export type LoginFormState = 'idle' | 'submitting' | 'error' | 'locked'

export interface LoginFormValues {
  email: string
  password: string
  remember: boolean
}

export interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => void
  state?: LoginFormState
  error?: string
  /** Failed attempts this session (display only — backend has no lockout). */
  attempt?: number
  maxAttempts?: number
  className?: string
}

/** v2.2 — mirrors mocks/auth-login.html form block (thumb zone). */
export function LoginForm({ onSubmit, state = 'idle', error, attempt = 0, maxAttempts = 5, className }: LoginFormProps) {
  const id = useId()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [show, setShow] = useState(false)
  const [focus, setFocus] = useState<'email' | 'password' | null>(null)
  const submitting = state === 'submitting'
  const disabled = submitting || state === 'locked'
  const hasError = state === 'error' || state === 'locked'

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (disabled || !email || !password) return
    onSubmit({ email: email.trim(), password, remember })
  }

  return (
    <>
      {hasError && (
        <div className="toast2 mb-3 mr-10 in" style={{ ['--i' as string]: 7 }} role="alert" id={`${id}-error`}>
          <LuShieldAlert className="mt-0.5 size-4 text-danger" />
          <div className="flex-1">
            <p className="text-[13px] leading-tight">{error ?? 'Correo o contraseña no coinciden'}</p>
            <p className="meta mt-1">ERR_AUTH · intento {Math.min(attempt, maxAttempts)}/{maxAttempts}</p>
          </div>
        </div>
      )}
      <form noValidate onSubmit={handleSubmit} className={cn('in', className)} style={{ ['--i' as string]: 8 }} aria-busy={submitting || undefined}>
        <div className="cell overflow-hidden rounded-[6px_22px_22px_22px]">
          <label className={cn('m-1 block rounded-[4px_18px_8px_8px] border border-transparent px-4 pt-2.5', focus === 'email' && 'ring-focus')}>
            <span className={cn('meta', focus === 'email' && '!text-mint')}>01 · Correo</span>
            <input
              type="email" inputMode="email" autoComplete="email" autoCapitalize="none" required
              value={email} onChange={(e) => setEmail(e.target.value)} disabled={disabled}
              onFocus={() => setFocus('email')} onBlur={() => setFocus(null)}
              aria-invalid={hasError || undefined} aria-describedby={hasError ? `${id}-error` : undefined}
              className="mt-0.5 block w-full bg-transparent pb-2.5 text-[17px] outline-none caret-[var(--accent)]"
            />
          </label>
          <label className={cn('m-1 flex items-end gap-2 rounded-[8px] border border-transparent px-4 pt-2', focus === 'password' && 'ring-focus')}>
            <span className="flex-1">
              <span className={cn('meta', focus === 'password' && '!text-mint')}>02 · Contraseña</span>
              <input
                type={show ? 'text' : 'password'} autoComplete="current-password" required
                value={password} onChange={(e) => setPassword(e.target.value)} disabled={disabled}
                onFocus={() => setFocus('password')} onBlur={() => setFocus(null)}
                aria-invalid={hasError || undefined}
                className="mt-0.5 block w-full bg-transparent pb-3 text-[17px] tracking-[.2em] outline-none caret-[var(--accent)]"
              />
            </span>
            <button type="button" onClick={() => setShow((v) => !v)} className="tap -mr-2 grid place-items-center text-muted" aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
              {show ? <LuEyeOff className="size-5" /> : <LuEye className="size-5" />}
            </button>
          </label>
        </div>
        <div className="mt-3 flex items-stretch gap-2">
          <button type="submit" disabled={disabled || !email || !password} className="fab2 press flex h-[56px] flex-1 items-center justify-between rounded-[16px_16px_16px_6px] px-5 text-[16px] font-semibold disabled:opacity-60">
            {submitting ? 'Entrando…' : 'Entrar a mi dinero'}<LuArrowUpRight className="size-5" />
          </button>
          {/* Biometric: visual only (no-op) until a WebAuthn contract exists. */}
          <button type="button" className="bio press" aria-label="Entrar con huella"><LuFingerprint className="size-6 text-mint drop-shadow-[0_0_8px_var(--accent)]" /></button>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <button type="button" aria-pressed={remember} onClick={() => setRemember((v) => !v)} className={cn('meta flex min-h-11 items-center gap-1.5', remember && '!text-text')} title="Mantener sesión en este equipo">
            <LuShieldCheck className={cn('size-3.5', remember && 'text-mint')} />{remember ? 'Sesión ligada a este equipo' : 'Sesión no recordada'}
          </button>
          <a href="#" className="meta min-h-11 inline-flex items-center !text-text underline underline-offset-4">¿Olvidaste?</a>
        </div>
      </form>
    </>
  )
}
