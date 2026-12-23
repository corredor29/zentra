import { LuSmartphone, cn, formatCop } from '@/shared/ui'

export interface PendingMobileBannerProps {
  count: number
  totalAmount: number
  onReview: () => void
  className?: string
}

/** Compact v2.2 banner: captures with Outcome=PENDING_RECONCILIATION already discount the daily limit. */
export function PendingMobileBanner({ count, totalAmount, onReview, className }: PendingMobileBannerProps) {
  if (count <= 0 && totalAmount <= 0) return null
  return (
    <div role="status" className={cn('flex items-center gap-3 rounded-card border border-[color:rgba(251,191,36,.28)] bg-warnsoft p-3', className)}>
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[12px]" style={{ background: '#FBBF241f', color: '#FBBF24' }}><LuSmartphone className="size-5" /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-medium text-warn">{count} {count === 1 ? 'pago' : 'pagos'} por clasificar</p>
        <p className="text-[12px] text-muted"><span className="num">{formatCop(totalAmount)}</span> · descuento preventivo aplicado</p>
      </div>
      <button type="button" onClick={onReview} className="press tap min-h-11 px-2 text-[13px] font-medium text-mint">Asignar</button>
    </div>
  )
}
