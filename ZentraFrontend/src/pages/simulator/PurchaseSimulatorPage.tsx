import { useState } from 'react'
import { BudgetHeader } from '@/features/budgets'
import { IncomeRatioAlert, PayoffStrategyToggle, SimulatorCompare, SmartCutList, mockPurchaseRequest, usePayoffSimulation, usePurchaseSimulation } from '@/features/simulations'
import { ErrorState, SkeletonBlock } from '@/shared/ui'

const fmt = new Intl.NumberFormat('es-CO')
const HistoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" />
  </svg>
)

export default function PurchaseSimulatorPage() {
  const [price, setPrice] = useState(mockPurchaseRequest.price)
  const req = { ...mockPurchaseRequest, price }
  const { state, data, running, run } = usePurchaseSimulation(req)
  const payoff = usePayoffSimulation()
  return (
    <section className="pb-40">
      <BudgetHeader kick="Contado vs cuotas" title="Simulador" backTo="/simulator"
        action={<button type="button" className="press tap grid size-11 place-items-center rounded-full s2" aria-label="Historial (próximamente)" onClick={() => {}}><HistoryIcon /></button>} />
      <label className="field block px-4 py-4 in">
        <span className="kick">Precio · {req.itemName}</span>
        <span className="flex items-baseline gap-1">
          <span className="text-[22px] text-muted">$</span>
          <input inputMode="numeric" aria-label="Precio" value={price ? fmt.format(price) : ''}
            onChange={(e) => setPrice(Number(e.target.value.replace(/\D/g, '')) || 0)}
            className="num w-full bg-transparent text-[40px] font-semibold tracking-[-0.04em] outline-none" />
        </span>
      </label>
      {state === 'loading' && <div className="mt-3 space-y-3"><SkeletonBlock h={140} /><SkeletonBlock h={72} /><SkeletonBlock h={168} /></div>}
      {state === 'error' && <div className="mt-3"><ErrorState message="No pudimos simular esta compra." onRetry={() => void run(req, true)} /></div>}
      {state === 'ready' && data && (
        <>
          <SimulatorCompare result={data} price={price} />
          <IncomeRatioAlert result={data} />
          <SmartCutList cuts={data.suggestedCutsIfShort} />
        </>
      )}
      <PayoffStrategyToggle value={payoff.strategy} onChange={payoff.setStrategy} result={payoff.data} loading={payoff.loading} />
      <div className="fixed inset-x-5 bottom-[100px] z-30 mx-auto max-w-[440px]">
        <button type="button" disabled={running || !price} onClick={() => void run(req)} aria-busy={running}
          className="cta press flex h-14 w-full items-center justify-center gap-2 text-[16px] disabled:opacity-70">
          {running && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
          {running ? 'Calculando…' : 'Calcular de nuevo'}
        </button>
      </div>
    </section>
  )
}
