import { cn } from '@/shared/ui'

export interface FreeCashflowMeterProps {
  /** Backend value: incomes − budgets − debt installments − savings goals. Not forced to 0. */
  unassignedFreeCashFlow: number
  totalExpectedIncome?: number
  totalAssigned?: number
  totalDebtInstallments?: number
  totalSavingsGoals?: number
  onAssign?: () => void
  className?: string
}

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

/** Mock budget.html: `.s1.edge` card, 52px mint display, segmented bar categorías/cuotas/metas/libre. */
export function FreeCashflowMeter({ unassignedFreeCashFlow: value, totalExpectedIncome, totalAssigned = 0, totalDebtInstallments = 0, totalSavingsGoals = 0, className }: FreeCashflowMeterProps) {
  const neg = value < 0
  const income = totalExpectedIncome ?? 0
  const base = Math.max(income, totalAssigned + totalDebtInstallments + totalSavingsGoals + Math.max(value, 0), 1)
  const w = (v: number) => `${(Math.max(v, 0) / base) * 100}%`
  return (
    <section className={cn('s1 edge p-5 in', className)}>
      <p className="kick">Flujo libre sin asignar</p>
      <p className={cn('display mt-2 text-[52px]', neg ? 'text-warn' : 'text-mint')}>
        <span className="text-[24px] text-muted">{neg ? '−$ ' : '$ '}</span>{nf.format(Math.abs(value))}
      </p>
      <p className="mt-2 text-[13px] text-muted">
        Ingresos <span className="num">$ {nf.format(income)}</span> − presupuestos − cuotas − metas. No tiene que quedar en 0.
      </p>
      <div className="mt-4 flex h-2 gap-[3px]" aria-hidden>
        <span className="rounded-full bg-text" style={{ width: w(totalAssigned) }} />
        <span className="rounded-full bg-warn" style={{ width: w(totalDebtInstallments) }} />
        <span className="rounded-full bg-[#38BDF8]" style={{ width: w(totalSavingsGoals) }} />
        {value > 0 && <span className="flex-1 rounded-full bg-mint" />}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3 text-[11px] text-muted">
        <span>Categorías</span><span>Cuotas</span><span>Metas</span><span className="text-mint">Libre</span>
      </div>
    </section>
  )
}
