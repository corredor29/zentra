import { formatCop } from '@/shared/ui'
import type { PurchaseSimulationResult } from '../types'

const pct = (r?: number, d = 0) => (r == null ? '—' : `${(r * 100).toLocaleString('es-CO', { maximumFractionDigits: d })}%`)

export interface SimulatorCompareProps { result: PurchaseSimulationResult; price: number }

/** Contado vs cuotas cards (mock simulator.html). Values come from the API; no client math. */
export function SimulatorCompare({ result: r, price }: SimulatorCompareProps) {
  const cashRec = (r.recommended ?? 'CASH') === 'CASH'
  const card = (rec: boolean) => (rec ? 's2 edge relative p-4' : 's1 relative p-4')
  const recStyle = { borderColor: 'rgba(124,255,178,.35)' }
  const pill = <span className="pill p-mint absolute -top-2.5 left-3 bg-s2">Recomendado</span>
  return (
    <div className="mt-3 grid grid-cols-2 gap-2 in" style={{ ['--i' as string]: 1 }}>
      <section className={card(cashRec)} style={cashRec ? recStyle : undefined}>
        {cashRec && pill}
        <p className="kick mt-2">Contado</p>
        <p className="display mt-2 whitespace-nowrap text-[26px]">{formatCop(r.cashTotal ?? price)}</p>
        <p className="mt-2 text-[12px] text-muted">{r.cashDiscountRate ? `${pct(r.cashDiscountRate)} descuento` : 'Sin descuento'}<br />Interés {formatCop(0)}</p>
      </section>
      <section className={card(!cashRec)} style={!cashRec ? recStyle : undefined}>
        {!cashRec && pill}
        <p className="kick mt-2">{r.installmentsCount ?? '—'} cuotas · {pct(r.monthlyRate, 1)} m</p>
        <p className="display mt-2 whitespace-nowrap text-[26px]">{r.financedTotal != null ? formatCop(r.financedTotal) : '—'}</p>
        <p className="mt-2 text-[12px] text-muted">{formatCop(r.estimatedMonthlyInstallment)} / mes<br />Interés <span className="text-danger">{formatCop(r.totalInterestPaidIfFinanced)}</span></p>
      </section>
    </div>
  )
}
