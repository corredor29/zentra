import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthError, useAuth } from '@/app/providers/AuthProvider'
import { LoginForm, type LoginFormState, type LoginFormValues } from '@/features/auth'
import { AuthLayout } from './AuthLayout'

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
    <AuthLayout>
      <LoginForm onSubmit={handleSubmit} state={state} error={error} attempt={attempt} />
      <Link to="/register" className="press tap mt-1 grid place-items-center text-[14px] text-muted">
        <span>¿Primera vez? <span className="font-medium text-mint">Crea tu cuenta</span></span>
      </Link>
    </AuthLayout>
  )
}
