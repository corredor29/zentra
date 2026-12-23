import { useState, type CSSProperties } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AuthError, useAuth } from '@/app/providers/AuthProvider'
import { LoginForm, type LoginFormState, type LoginFormValues } from '@/features/auth'

const i = (n: number) => ({ ['--i' as string]: n }) as CSSProperties

/** v2.2 — mirrors mocks/auth-login.html */
export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [state, setState] = useState<LoginFormState>('idle')
  const [error, setError] = useState<string>()
  const [attempt, setAttempt] = useState(0)

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/'

  const handleSubmit = async (values: LoginFormValues) => {
    setState('submitting')
    setError(undefined)
    try {
      await login(values)
      navigate(from, { replace: true })
    } catch (e) {
      setAttempt((a) => a + 1)
      // Real API: 401 wrong creds / 400 server message (no 423). LOCKED only from mock mode.
      setState(e instanceof AuthError && e.code === 'LOCKED' ? 'locked' : 'error')
      setError(e instanceof AuthError && e.code === 'INVALID_CREDENTIALS' && e.message === 'Correo o contraseña incorrectos.'
        ? 'Correo o contraseña no coinciden'
        : e instanceof Error ? e.message : undefined)
    }
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[var(--bg)] text-text">
      <div aria-hidden className="bloom-shard -left-[120px] top-[150px]" />
      <div aria-hidden className="bloom-shard -right-[300px] top-[520px] !opacity-30" style={{ transform: 'rotate(160deg)' }} />
      <div aria-hidden className="grain grain-10" />
      <div aria-hidden className="scan" />
      <div aria-hidden className="vig-2" />
      <main
        className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[480px] flex-col overflow-hidden px-6"
        style={{ paddingTop: 'max(12px, env(safe-area-inset-top))', paddingBottom: 'max(28px, env(safe-area-inset-bottom))' }}
      >
        <div className="mt-3 flex items-start justify-between in" style={i(0)}>
          <div className="meta leading-[14px]">ZNT/OS<br /><span className="text-text">v2.2.0 · build 0412</span></div>
          <div className="meta text-right leading-[14px]">SESSION ⟶ —<br /><span className="text-mint">● POCO F9 PRO</span></div>
        </div>
        <div className="mt-4 flex items-center gap-3 in" style={i(1)}>
          <span className="meta text-mint">001</span><span className="h-px flex-1 bg-[var(--line2)]" /><span className="meta">Finanzas personales · COP</span>
        </div>
        <h1 className="poster -ml-[30px] mt-5" aria-label="Zentra">
          <span className="reveal" style={i(0)}>Z</span><span className="reveal" style={i(1)}>E</span><span className="reveal o" style={i(2)}>N</span><br />
          <span className="ml-[96px]" /><span className="reveal" style={i(3)}>T</span><span className="reveal" style={i(4)}>R</span><span className="reveal" style={i(5)}>A</span>
        </h1>
        <div className="ml-[118px] mt-4 border-l border-[var(--accent)] pl-3 in" style={i(5)}>
          <p className="text-[15px] leading-[20px]">Cada peso con un trabajo.</p>
          <p className="mt-1 text-[12.5px] leading-[17px] text-muted">Sabes tu <span className="text-text">tope de hoy</span> antes de sacar la tarjeta.</p>
        </div>
        <div className="mt-3 flex gap-3 whitespace-nowrap pl-[118px] in" style={i(6)}>
          <span className="meta">Base cero</span><span className="meta">Tope diario</span><span className="meta">Deudas</span>
        </div>
        <div className="mt-auto pt-8" />
        <LoginForm onSubmit={handleSubmit} state={state} error={error} attempt={attempt} />
      </main>
    </div>
  )
}
