import { formatCop } from '@/shared/ui'
import type { PayoffSimulationResult, PayoffStrategy } from '../types'

const label = (iso?: string) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('es-CO', { month: 'short', year: 'numeric' }).replace('.', '').replace(' de ', ' ') : '—')
const opts: { v: PayoffStrategy; t: string }[] = [{ v: 'SNOWBALL', t: 'Bola de nieve' }, { v: 'AVALANCHE', t: 'Avalancha' }]

export interface PayoffStrategyToggleProps { value: PayoffStrategy; onChange: (s: PayoffStrategy) => void; result?: PayoffSimulationResult; loading?: boolean; showTitle?: boolean }

export function PayoffStrategyToggle({ value, onChange, result, loading, showTitle = true }: PayoffStrategyToggleProps) {
  return (
    <>
      {showTitle && <p className="kick mt-7">Estrategia de pago</p>}
      <div role="radiogroup" aria-label="Estrategia de pago" className="mt-2 grid grid-cols-2 gap-1 rounded-full bg-s1 p-1 text-[13px]">
        {opts.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)}
            className={`press rounded-full py-2.5 ${value === o.v ? 'bg-text font-medium text-bg' : 'text-muted'}`}>{o.t}</button>
        ))}
      </div>
      <p className={`mt-3 text-[13px] text-muted ${loading ? 'opacity-50' : ''}`} aria-live="polite">
        {!result && !loading ? <>Libre de deudas · intereses totales: <span className="text-text">API pendiente</span></> : <>Libre de deudas <span className="text-text">{result?.debtFreeLabel ?? label(result?.debtFreeDate)}</span> · intereses totales{' '}
        <span className="num text-text">{result ? formatCop(result.totalInterest) : '—'}</span></>}
      </p>
    </>
  )
}
