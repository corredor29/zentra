import { CategoryIcon, LuCheck, LuCreditCard, LuSmartphone, categoryTone, cn, formatCop } from '@/shared/ui'
import type { Tx } from '../types'

export interface TransactionRowProps { tx: Tx; onSelect?: (id: string) => void; className?: string }

function TileGlyph({ tx }: { tx: Tx }) {
  if (tx.category) return <CategoryIcon name={tx.category.iconName} className="size-5" />
  if (tx.source === 'mobile') return <LuSmartphone className="size-5" />
  if (tx.source === 'activity') return <LuCheck className="size-5" />
  return <LuCreditCard className="size-5" />
}

export function TransactionRow({ tx, onSelect, className }: TransactionRowProps) {
  const tone = categoryTone(tx.category?.colorHex)
  const extra = tx.source === 'activity' ? (tx.note ?? 'Actividad completada') : tx.note
  const meta = [tx.category?.name, tx.account?.name, extra, tx.status === 'PENDING' ? 'Pendiente' : undefined].filter(Boolean).join(' · ')
  const body = (
    <>
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[12px]" style={{ background: tone.bg, color: tone.ink }}><TileGlyph tx={tx} /></span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-[15px] font-semibold text-text">{tx.merchant ?? 'Sin comercio'}</span>
        {meta && <span className="meta line-clamp-2">{meta}</span>}
      </span>
      <span className="num shrink-0 text-right text-[15px] font-bold text-text">−{formatCop(tx.amount, 'never')}</span>
    </>
  )
  const cls = cn('flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left', className)
  return onSelect ? <button type="button" onClick={() => onSelect(tx.id)} className={cn('press', cls)}>{body}</button> : <div className={cls}>{body}</div>
}
