import { LuSmartphone, cn, formatCop } from '@/shared/ui'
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

/** Captured payments that still need an envelope. PENDING already discounts the daily limit. */
export function PendingTray({ items, onAssign, className, limit, onSeeAll }: PendingTrayProps) {
  if (items.length === 0) return null
  const shown = limit ? items.slice(0, limit) : items
  return (
    <section className={cn('alert overflow-hidden', className)}>
      <div className="flex items-center gap-2 px-4 pt-4">
        <LuSmartphone className="size-5 text-warn" />
        <h2 className="text-[16px] font-bold text-text">{items.length === 1 ? 'Un pago sin sobre' : `${items.length} pagos sin sobre`}</h2>
      </div>
      <ul className="divide mt-1">
        {shown.map((p) => (
          <li key={p.logId} className="flex min-h-[64px] items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-[15px] font-semibold text-text">{p.extractedMerchantName ?? `Compra ${p.institutionName}`}</p>
              <p className="meta"><span className="num font-semibold text-text">{formatCop(-p.extractedAmount)}</span> · {p.institutionName} · {relativeTime(p.capturedAt)}</p>
            </div>
            <button type="button" onClick={() => onAssign(p.logId)} className="cta press min-h-11 shrink-0 px-4 text-[14px]" aria-label={`Asignar ${p.extractedMerchantName ?? p.institutionName}`}>Asignar</button>
          </li>
        ))}
      </ul>
      {onSeeAll && limit && items.length > limit && (
        <button type="button" onClick={onSeeAll} className="press tap w-full border-t hair px-4 py-3 text-left text-[14px] font-semibold text-warn">Ver los {items.length} pagos</button>
      )}
    </section>
  )
}
