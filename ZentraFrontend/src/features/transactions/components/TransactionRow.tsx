import { CategoryIcon, LuCheck, LuCreditCard, LuSmartphone, cn, formatCop } from '@/shared/ui'
import type { Tx } from '../types'

export interface TransactionRowProps { tx: Tx; onSelect?: (id: string) => void; className?: string }

/** No ColorHex in Tx today: stable palette by category id, source-based fallback. */
const PALETTE = ['#F97316', '#38BDF8', '#22C55E', '#E879F9', '#A78BFA', '#F472B6', '#2DD4BF', '#FACC15']
export function tileColor(tx: Tx): string {
  if (tx.source === 'mobile' || tx.status === 'PENDING') return '#FBBF24'
  if (tx.source === 'activity') return '#7CFFB2'
  const id = tx.category?.id
  if (!id) return '#8A8A93'
  let h = 0
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return PALETTE[h % PALETTE.length]
}

function TileGlyph({ tx }: { tx: Tx }) {
  if (tx.source === 'mobile') return <LuSmartphone className="size-5" />
  if (tx.source === 'activity') return <LuCheck className="size-5" />
  if (tx.category) return <CategoryIcon name={tx.category.iconName} className="size-5" />
  return <LuCreditCard className="size-5" />
}

export function TransactionRow({ tx, onSelect, className }: TransactionRowProps) {
  const color = tileColor(tx)
  const extra = tx.source === 'activity' ? (tx.note ?? 'actividad completada') : tx.note
  const meta = [tx.category?.name, tx.account?.name, extra, tx.status === 'PENDING' ? 'Pendiente' : undefined].filter(Boolean).join(' · ')
  return (
    <button
      type="button"
      onClick={() => onSelect?.(tx.id)}
      className={cn('press flex min-h-[60px] w-full items-center gap-3 px-4 py-3 text-left', className)}
    >
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[12px]" style={{ background: `${color}1f`, color }}>
        <TileGlyph tx={tx} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium text-text">{tx.merchant ?? 'Sin comercio'}</p>
        {meta && <p className="truncate text-[12px] text-muted">{meta}</p>}
      </div>
      <p className="num shrink-0 text-right text-[15px] font-medium text-text">−{formatCop(tx.amount, 'never')}</p>
    </button>
  )
}
