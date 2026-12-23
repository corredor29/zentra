import { HeroEnvelope, formatCop } from '@/shared/ui'

export interface FreeCashflowMeterProps {
  /** Backend value: incomes − budgets − debt installments − savings goals. Not forced to 0. */
  unassignedFreeCashFlow: number
  totalExpectedIncome?: number
  totalAssigned?: number
  totalDebtInstallments?: number
  totalSavingsGoals?: number
}

/** How the month's income is split. What is left is the note itself; the legend carries the other figures. */
export function FreeCashflowMeter({ unassignedFreeCashFlow: value, totalExpectedIncome = 0, totalAssigned = 0, totalDebtInstallments = 0, totalSavingsGoals = 0 }: FreeCashflowMeterProps) {
  const parts = [
    { label: 'En sobres', value: totalAssigned, color: '#FFFFFF' },
    { label: 'Cuotas', value: totalDebtInstallments, color: '#FFC93C' },
    { label: 'Metas', value: totalSavingsGoals, color: '#FF9ECF' },
    { label: 'Sin asignar', value: Math.max(0, value), color: 'var(--paper)' },
  ]
  const base = Math.max(parts.reduce((sum, p) => sum + p.value, 0), 1)
  return (
    <HeroEnvelope label={value < 0 ? 'Repartiste de más' : 'Te falta por repartir'} amount={Math.abs(value)}>
      <p className="text-[14px] font-medium">De <span className="num font-bold">{formatCop(totalExpectedIncome)}</span> de ingresos</p>
      <div className="mt-3 flex h-3 gap-[3px] overflow-hidden rounded-full" aria-hidden>
        {parts.filter((p) => p.value > 0).map((p) => <span key={p.label} style={{ width: `${(p.value / base) * 100}%`, background: p.color }} />)}
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2">
        {parts.slice(0, 3).map((p) => (
          <div key={p.label} className="min-w-0">
            <dt className="flex items-center gap-1.5 text-[13px] font-medium"><span className="size-2.5 shrink-0 rounded-full" style={{ background: p.color }} />{p.label}</dt>
            <dd className="num text-[15px] font-bold tracking-[-.02em]">{formatCop(p.value)}</dd>
          </div>
        ))}
      </dl>
    </HeroEnvelope>
  )
}
