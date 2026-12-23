import { Link } from 'react-router-dom'
import { BudgetHeader } from '@/features/budgets'
import { ChevronRightIcon } from '@/shared/ui'

const cards = [
  { to: '/simulator/purchase', kick: 'Contado vs cuotas', title: '¿Lo compro a cuotas?', body: 'Compara contado y financiado, y mira si tu deuda sigue sana.', cls: 's2 edge' },
  { to: '/simulator/payoff', kick: 'Bola de nieve / avalancha', title: '¿Cuándo quedo libre de deudas?', body: 'Elige estrategia y mira fecha e intereses totales.', cls: 's1' },
]

/** Hub: the full mock lives at /simulator/purchase; payoff is a focused deep-link reusing PayoffStrategyToggle. */
export default function SimulatorPage() {
  return (
    <section className="pb-40">
      <BudgetHeader kick="Herramientas" title="Simulador" />
      <div className="space-y-3">
        {cards.map((c, i) => (
          <Link key={c.to} to={c.to} className={`press block ${c.cls} p-4 in`} style={{ ['--i' as string]: i }}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="kick">{c.kick}</p>
                <p className="mt-1 text-[17px] font-medium text-text">{c.title}</p>
                <p className="mt-1 text-[13px] text-muted">{c.body}</p>
              </div>
              <ChevronRightIcon className="shrink-0 text-muted" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
