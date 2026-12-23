import { useCallback, useEffect, useState } from 'react'
import type { AsyncState } from '@/shared/ui'
import { authApi } from '../api/authApi'
import type { AuthDevice } from '../types'

export function useAuthDevices() {
  const [state, setState] = useState<AsyncState>('loading')
  const [devices, setDevices] = useState<AuthDevice[]>([])
  const [busyId, setBusyId] = useState<string | null>(null)
  const [revokingOthers, setRevokingOthers] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setState('loading')
    try { setDevices(await authApi.listDevices()); setState('ready') } catch { setState('error') }
  }, [])
  useEffect(() => { void reload() }, [reload])

  const revoke = useCallback(async (id: string) => {
    setActionError(null); setBusyId(id)
    try { await authApi.revokeDevice(id); setDevices((ds) => ds.filter((d) => d.id !== id)) }
    catch { setActionError('No pudimos cerrar esa sesión. Intenta de nuevo.'); await reload() }
    finally { setBusyId(null) }
  }, [reload])

  /** DELETE each non-current device sequentially. Never calls logoutAll (would kill this session). */
  const revokeOthers = useCallback(async () => {
    setActionError(null); setRevokingOthers(true)
    try {
      for (const d of devices.filter((x) => !x.current)) {
        await authApi.revokeDevice(d.id)
        setDevices((ds) => ds.filter((x) => x.id !== d.id))
      }
    } catch {
      setActionError('Algunas sesiones no se pudieron cerrar. Actualizamos la lista.')
      await reload()
    } finally { setRevokingOthers(false) }
  }, [devices, reload])

  return { state, devices, reload, revoke, revokeOthers, busyId, revokingOthers, actionError }
}
