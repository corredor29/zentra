import type { CSSProperties } from 'react'
import { CategoryIconTile, LuLock, cn, type Health } from '@/shared/ui'

export interface CategoryBudgetRowProps {
  category: { id: string; name: string; iconName?: string; colorHex?: string }
  assigned: number
  spent: number
  /** API SemaphoreStatus — never computed client-side. */
  health: Health
  /** API ConsumedPercentage (0..100+). */
  consumedPercentage: number
  /** API AvailableAmount — used only for YELLOW copy. */
  available?: number
  onSelect?: () => void
  onReassign?: () => void
  className?: string
  style?: CSSProperties
}

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })
const money = (v: number) => `${v < 0 ? '−' : ''}$ ${nf.format(Math.abs(v))}`
const pctFmt = (v: number) => `${v.toLocaleString('es-CO', { maximumFractionDigits: 1, minimumFractionDigits: v % 1 === 0 && v >= 100 ? 0 : 1 })}%`

/** Mock budget.html `<li>` — tile, name, spent/assigned, mono %, .track, semaphore pill (API only). */
export function CategoryBudgetRow({ category, assigned, spent, health, consumedPercentage, available, onSelect, onReassign, className, style }: CategoryBudgetRowProps) {
  const red = health === 'RED'
  const color = category.colorHex || 'var(--accent)'
  return (
    <li className={cn('px-4 py-4', className)} style={style}>
      <button type="button" onClick={onSelect} className="press block w-full text-left">
        <div className="flex items-center gap-3">
          <CategoryIconTile iconName={category.iconName} colorHex={category.colorHex} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-[15px] font-medium text-text">
              {category.name}
              {red && <LuLock className="size-3.5 shrink-0 text-danger" aria-label="Bloqueada" />}
            </p>
            <p className="num text-[12px] text-muted">{money(spent)} de {money(assigned)}</p>
          </div>
          <span className="num mono text-[13px] text-text">{pctFmt(consumedPercentage)}</span>
        </div>
        <div className="track mt-3" role="progressbar" aria-label={`${category.name} consumido`} aria-valuenow={Math.round(consumedPercentage)} aria-valuemin={0} aria-valuemax={100}>
          <b style={{ transform: `scaleX(${Math.max(0, Math.min(consumedPercentage / 100, 1))})`, background: color }} />
        </div>
      </button>
      <div className="mt-3 flex items-center justify-between gap-2">
        {health === 'GREEN' && <span className="pill p-ok"><i />En control</span>}
        {health === 'YELLOW' && <span className="pill p-warn"><i />Atento{available != null && <> · Te quedan <span className="num">{money(available)}</span></>}</span>}
        {red && <span className="pill p-danger"><i />Llegaste al 100%</span>}
        {red && onReassign && (
          <button type="button" onClick={onReassign} className="cta press h-9 px-4 text-[13px]">Reasignar</button>
        )}
      </div>
    </li>
  )
}