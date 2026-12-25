import { useCallback, useEffect, useState } from 'react'
import type { AsyncState } from '@/shared/ui'
import { api } from './http'
import { useInvalidation } from './invalidation'

/** Reads `path` and reads it again whenever anything is saved. Pass undefined to wait. */
export function useApi<T>(path: string | undefined) {
  const [state, setState] = useState<AsyncState>('loading')
  const [data, setData] = useState<T>()
  const load = useCallback((silent = false) => {
    if (!path) return
    if (!silent) setState('loading')
    api.get<T>(path).then((d) => { setData(d); setState('ready') }, () => { if (!silent) setState('error') })
  }, [path])
  useEffect(() => load(), [load])
  useInvalidation(['dashboard', 'transactions'], () => load(true))
  return { state, data, reload: () => load() }
}
