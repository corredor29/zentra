import { LuCreditCard, LuSmartphone, cn, formatCop } from '@/shared/ui'
import { relativeTime } from '../lib/group'
import type { PendingMobileNotificationResponse } from '../types'

export interface PendingTrayProps {
  items: PendingMobileNotificationResponse[]
  onAssign: (logId: string) => void
  className?: string
  /** Optional cap (list page preview). */
  limit?: number
  onSeeAll?: () => void
}

/** v2.2 amber "Por clasificar" card (mock transactions.html). PENDING already discounts the daily limit. */
export function PendingTray({ items, onAssign, className, limit, onSeeAll }: PendingTrayProps) {
  if (items.length === 0) return null
  const shown = limit ? items.slice(0, limit) : items
  return (
    <section className={cn('overflow-hidden rounded-card border border-[color:rgba(251,191,36,.28)] bg-[linear-gradient(180deg,rgba(251,191,36,.10),transparent)] in', className)} style={{ ['--i' as string]: 1 }}>
      <div className="flex items-center justify-between px-4 pt-4">
        <p className="text-[14px] font-medium text-text"><LuSmartphone className="mr-1 inline size-4 text-warn" />Por clasificar</p>
        <span className="mono text-[11px] text-muted">PENDING_RECONCILIATION</span>
      </div>
      <ul className="divide mt-2">
        {shown.map((p, i) => {
          const title = p.extractedMerchantName ? `${p.institutionName} · ${p.extractedMerchantName}` : `Compra ${p.institutionName}`
          const meta = p.extractedMerchantName
            ? `${relativeTime(p.capturedAt)} · ya descontado del tope`
            : 'Sin comercio · Descuento preventivo aplicado'
          return (
            <li key={p.logId} className="flex min-h-[60px] items-center gap-3 px-4 py-3">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[12px]" style={{ background: '#FBBF241f', color: '#FBBF24' }}>
                <LuCreditCard className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-medium text-text">{title}</p>
                <p className="truncate text-[12px] text-muted">{meta}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="num text-[15px] font-medium text-text">{formatCop(-p.extractedAmount)}</p>
                <button type="button" onClick={() => onAssign(p.logId)} className="press tap mt-1 text-[12px] font-medium text-mint">
                  {i === 0 ? 'Asignar categoría y cuenta' : 'Asignar'}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      {onSeeAll && limit && items.length > limit && (
        <button type="button" onClick={onSeeAll} className="press tap w-full border-t hair px-4 py-3 text-left text-[13px] font-medium text-mint">
          Ver los {items.length} pendientes
        </button>
      )}
    </section>
  )
}
