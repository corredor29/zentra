import { useCallback, useEffect, useState } from 'react'
import type { AsyncState } from '@/shared/ui'
import { simulationsApi } from '../api/simulationsApi'
import type { PayoffSimulationResult, PayoffStrategy, PurchaseSimulationRequest, PurchaseSimulationResult } from '../types'

/** Initial load shows skeleton; later runs keep data and flip `running` (button spinner, not full page). */
export function usePurchaseSimulation(initial: PurchaseSimulationRequest) {
  const [state, setState] = useState<AsyncState>('loading')
  const [running, setRunning] = useState(false)
  const [data, setData] = useState<PurchaseSimulationResult>()
  const run = useCallback(async (req: PurchaseSimulationRequest, first = false) => {
    if (first) setState('loading'); else setRunning(true)
    try { setData(await simulationsApi.simulatePurchase(req)); setState('ready') }
    catch { if (first) setState('error') }
    finally { setRunning(false) }
  }, [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void run(initial, true) }, [run])
  return { state, data, running, run }
}

export function usePayoffSimulation(initial: PayoffStrategy = 'AVALANCHE') {
  const [strategy, setStrategy] = useState<PayoffStrategy>(initial)
  // API PENDIENTE: no payoff endpoint in R2D2 Swagger. No request is made; `data` stays undefined until the API exists.
  const data: PayoffSimulationResult | undefined = undefined
  return { strategy, setStrategy, data, loading: false, error: false, pending: true as const }
}
