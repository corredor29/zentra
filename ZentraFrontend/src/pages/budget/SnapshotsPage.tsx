import { useEffect, useState } from 'react'
import { BudgetHeader, SnapshotStrip, budgetsApi, type DailySnapshot } from '@/features/budgets'
import { SkeletonBlock, cn } from '@/shared/ui'

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

export default function SnapshotsPage() {
  const [items, setItems] = useState<DailySnapshot[]>()
  useEffect(() => { void budgetsApi.getSnapshots().then(setItems).catch(() => setItems([])) }, [])
  return (
    <section className="pb-40">
      <BudgetHeader kick="% del límite usado" title="Historial diario" backTo="/budget" />
      {!items ? <SkeletonBlock h={200} /> : (
        <>
          <section className="s1 edge p-5 in"><p className="kick mb-3">Últimos {items.length} días</p><SnapshotStrip snapshots={items} /></section>
          <ul className="mt-4 s1 divide overflow-hidden in" style={{ ['--i' as string]: 1 }}>
            {[...items].reverse().map((s) => {
              const over = s.limit > 0 && s.spent > s.limit
              return (
                <li key={s.date} className="flex items-center justify-between gap-3 px-4 py-4">
                  <span className="text-[15px] text-text first-letter:uppercase">{new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(`${s.date}T12:00:00`))}</span>
                  <span className="num text-[13px]"><span className={cn('font-medium', over ? 'text-danger' : 'text-text')}>$ {nf.format(s.spent)}</span> <span className="text-muted">/ $ {nf.format(s.limit)}</span></span>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}
