import { formatCop } from '@/shared/ui'
import { dayLabel } from '../lib/group'
import type { TxGroup } from '../types'
import { TransactionRow } from './TransactionRow'

export interface TransactionListProps {
  groups: TxGroup[]
  onSelect?: (id: string) => void
}

/** Movements by day, each day with its total. */
export function TransactionList({ groups, onSelect }: TransactionListProps) {
  return (
    <div className="flex flex-col">
      {groups.map((g) => (
        <section key={g.date} className="mt-6">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="h-sec">{dayLabel(g.date)}</h2>
            <p className="num text-[14px] font-semibold text-muted">−{formatCop(g.items.reduce((sum, tx) => sum + tx.amount, 0), 'never')}</p>
          </div>
          <ul className="s1 divide mt-2 overflow-hidden">
            {g.items.map((tx) => <li key={tx.id}><TransactionRow tx={tx} onSelect={onSelect} /></li>)}
          </ul>
        </section>
      ))}
    </div>
  )
}
