import { SkeletonBlock, cn } from '@/shared/ui'
import type { IncomeItem } from '../types'

export interface IncomeListProps { incomes: IncomeItem[]; onAdd?: () => void; onConfirm?: (incomeId: string) => void; loading?: boolean; className?: string }

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })
const short = (iso: string) => new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' }).format(new Date(`${iso}T12:00:00`)).replace('.', '')

/** v2.2 list: `.s1.divide` rows, meta date, status pill. */
export function IncomeList({ incomes, onAdd, onConfirm, loading, className }: IncomeListProps) {
  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="h-sec">Tus ingresos</h2>
        {onAdd && <button type="button" onClick={onAdd} className="press min-h-11 px-2 text-[14px] font-semibold text-mint">Agregar</button>}
      </div>
      {loading ? (
        <SkeletonBlock h={40} lines={2} />
      ) : incomes.length === 0 ? (
        <p className="s1 px-4 py-4 text-[13px] text-muted">Aún no registras ingresos este mes.</p>
      ) : (
        <ul className="s1 divide overflow-hidden">
          {incomes.map((i, k) => (
            <li key={i.id} className={cn('flex items-center justify-between gap-3 px-4 py-4 in')} style={{ ['--i' as string]: k }}>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-text">{i.source}</p>
                <p className="meta mt-1">{short(i.date)}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="num text-[15px] font-semibold text-text">$ {nf.format(i.amount)}</span>
                {i.received || !onConfirm
                  ? <span className={cn('pill', i.received ? 'p-ok' : 'p-mute')}>{i.received ? 'Recibido' : 'Esperado'}</span>
                  : <button type="button" onClick={() => onConfirm(i.id)} aria-label={`Marcar ${i.source} como recibido`} className="press -mb-2 min-h-11 text-[14px] font-semibold text-mint">Marcar recibido</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
