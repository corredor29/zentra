import { useState, type FormEvent } from 'react'
import { BudgetHeader } from '@/features/budgets'
import { IncomeRatioAlert, SimulatorCompare, SmartCutList, usePurchaseSimulation } from '@/features/simulations'
import { Field, MoneyField } from '@/shared/ui'

export default function PurchaseSimulatorPage() {
  const [itemName, setItemName] = useState('')
  const [price, setPrice] = useState(0)
  const [months, setMonths] = useState('12')
  const [rate, setRate] = useState('2')
  const { data, error, running, run } = usePurchaseSimulation()
  const [simulatedPrice, setSimulatedPrice] = useState(0)
  const installments = Number(months) || 0
  const ready = !!itemName.trim() && price > 0 && installments >= 1 && !running

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!ready) return
    await run({ itemName: itemName.trim(), price, installments, monthlyRate: (Number(rate.replace(',', '.')) || 0) / 100 })
    setSimulatedPrice(price)
  }

  return (
    <section className="pb-40">
      <BudgetHeader kick="Contado vs cuotas" title="Simulador" backTo="/simulator" />
      <form onSubmit={submit} className="space-y-2">
        <Field label="¿Qué quieres comprar?" value={itemName} maxLength={120} onChange={(e) => setItemName(e.target.value)} placeholder="Portátil, nevera…" />
        <MoneyField label="Precio" value={price} onValue={setPrice} />
        <div className="grid grid-cols-2 gap-2">
          <Field label="Cuotas o meses" inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value.replace(/\D/g, ''))} />
          <Field label="Interés mensual %" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value.replace(/[^\d.,]/g, ''))} />
        </div>
        <button type="submit" disabled={!ready} aria-busy={running} className="cta press !mt-4 h-14 w-full text-[16px] disabled:opacity-50">{running ? 'Calculando…' : 'Calcular'}</button>
      </form>
      {error && <p role="alert" className="mt-4 text-[13px] text-danger">{error}</p>}
      {data && (
        <div className="mt-6">
          <SimulatorCompare result={data} price={simulatedPrice} />
          <IncomeRatioAlert result={data} />
          <SmartCutList cuts={data.suggestedCutsIfShort} />
        </div>
      )}
    </section>
  )
}
