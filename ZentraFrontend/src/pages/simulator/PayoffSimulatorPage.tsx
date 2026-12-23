import { BudgetHeader } from '@/features/budgets'
import { PayoffStrategyToggle, usePayoffSimulation } from '@/features/simulations'

export default function PayoffSimulatorPage() {
  const { strategy, setStrategy, data, loading, error } = usePayoffSimulation()
  return (
    <section className="pb-40">
      <BudgetHeader kick="Bola de nieve / avalancha" title="Estrategia de pago" backTo="/simulator" />
      <p className="text-[13px] text-muted in">Bola de nieve paga primero la deuda más pequeña; avalancha, la de mayor interés.</p>
      <PayoffStrategyToggle value={strategy} onChange={setStrategy} result={data} loading={loading} />
      {error && <p className="mt-3 text-[13px] text-danger">No pudimos calcular esta estrategia.</p>}
    </section>
  )
}
