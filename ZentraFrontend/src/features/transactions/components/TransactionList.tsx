import { EmptyCTA, EmptyPoster, EmptyRail, ErrorState, TransactionsSkeleton, type AsyncState } from '@/shared/ui'
import { dayLabel } from '../lib/group'
import type { TxGroup } from '../types'
import { TransactionRow } from './TransactionRow'

export interface TransactionListProps {
  groups: TxGroup[]
  state: AsyncState
  onSelect?: (id: string) => void
  onRetry?: () => void
  /** When empty, CTA navigates here (default /transactions/new). */
  onEmptyCta?: () => void
  onEmptySecondary?: () => void
  /** Month short tag for copy, e.g. NOV */
  monthTag?: string
  /** Hide empty poster (page owns it). */
  emptyOwnedByPage?: boolean
}

export function TransactionList({
  groups,
  state,
  onSelect,
  onRetry,
  onEmptyCta,
  onEmptySecondary,
  monthTag = 'MES',
  emptyOwnedByPage = false,
}: TransactionListProps) {
  if (state === 'loading') return <TransactionsSkeleton />
  if (state === 'error') return <ErrorState message="No pudimos cargar tus movimientos." onRetry={onRetry} />
  if (state === 'empty' || groups.length === 0) {
    if (emptyOwnedByPage) return null
    return (
      <EmptyPoster
        word="SIN"
        outlineIndex={2}
        ariaLabel="Sin"
        atmosphere
        rail={<EmptyRail label="EMPTY · LEDGER" />}
      >
        <div className="mt-1 flex items-baseline gap-3 in" style={{ ['--i' as string]: 4 }}>
          <span className="d-72 num text-muted/25">0</span>
          <span className="meta leading-[14px]">
            movimientos<br /><span className="text-text">en {monthTag}</span>
          </span>
        </div>
        <div className="empty-hair mt-4 in" style={{ ['--i' as string]: 5 }} />
        <p className="empty-sub mt-4 in" style={{ ['--i' as string]: 6 }}>
          El libro de {monthTag.toLowerCase()} está en blanco. Todavía no hay gastos, ingresos ni capturas.
        </p>
        <p className="empty-hint mt-3 in" style={{ ['--i' as string]: 7 }}>
          Registra el primer gasto a mano con el + o deja que una notificación bancaria cree la captura.
        </p>
        <ul className="mt-6 border-t hair in" style={{ ['--i' as string]: 8 }} aria-hidden>
          <li className="flex items-center justify-between py-3 opacity-35">
            <span className="meta">Hoy</span><span className="meta">—</span>
          </li>
          <li className="flex items-center gap-3 border-t hair py-3 opacity-25">
            <span className="size-10 rounded-[12px] cell" />
            <span className="h-2 max-w-[140px] flex-1 rounded sk-soft" style={{ background: 'rgba(255,255,255,.06)' }} />
            <span className="meta">$ —</span>
          </li>
          <li className="flex items-center gap-3 border-t hair py-3 opacity-15">
            <span className="size-10 rounded-[12px] cell" />
            <span className="h-2 max-w-[110px] flex-1 rounded sk-soft" style={{ background: 'rgba(255,255,255,.05)' }} />
            <span className="meta">$ —</span>
          </li>
        </ul>
        <EmptyCTA
          label="Registrar primer gasto"
          icon="plus"
          onPress={onEmptyCta ?? (() => undefined)}
          secondary={onEmptySecondary ? { label: 'Activar captura móvil', onPress: onEmptySecondary } : undefined}
        />
      </EmptyPoster>
    )
  }
  return (
    <div className="flex flex-col">
      {groups.map((g, i) => (
        <section key={g.date} className="in" style={{ ['--i' as string]: i + 2 }}>
          <h3 className="kick mt-6 px-1">{dayLabel(g.date)}</h3>
          <ul className="s1 divide mt-2 overflow-hidden">
            {g.items.map((tx) => <li key={tx.id}><TransactionRow tx={tx} onSelect={onSelect} /></li>)}
          </ul>
        </section>
      ))}
    </div>
  )
}
