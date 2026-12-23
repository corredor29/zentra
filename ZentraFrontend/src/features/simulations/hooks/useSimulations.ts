import { useCallback, useState } from 'react'
import { simulationsApi } from '../api/simulationsApi'
import type { PayoffSimulationResult, PayoffStrategy, PurchaseSimulationRequest, PurchaseSimulationResult } from '../types'

/** Runs only on demand: the API stores every simulation. */
export function usePurchaseSimulation() {
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string>()
  const [data, setData] = useState<PurchaseSimulationResult>()
  const run = useCallback(async (req: PurchaseSimulationRequest) => {
    setRunning(true); setError(undefined)
    try { setData(await simulationsApi.simulatePurchase(req)) }
    catch (e) { setError(e instanceof Error ? e.message : 'No pudimos simular esta compra.') }
    finally { setRunning(false) }
  }, [])
  return { data, error, running, run }
}

export function usePayoffSimulation(initial: PayoffStrategy = 'AVALANCHE') {
  const [strategy, setStrategy] = useState<PayoffStrategy>(initial)
  // API PENDIENTE: no payoff endpoint in R2D2 Swagger. No request is made; `data` stays undefined until the API exists.
  const data: PayoffSimulationResult | undefined = undefined
  return { strategy, setStrategy, data, loading: false, error: false, pending: true as const }
}
