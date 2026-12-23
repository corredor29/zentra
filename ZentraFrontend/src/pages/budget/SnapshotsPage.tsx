import { useEffect, useState } from 'react'
import { BudgetHeader, SnapshotStrip, budgetsApi, type DailySnapshot } from '@/features/budgets'
import { SkeletonBlock, cn } from '@/shared/ui'

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

export default function SnapshotsPage() {
  const [items, setItems] = useState<DailySnapshot[]>()
  useEffect(() => { void budgetsApi.getSnapshots().then(setItems).catch(() => setItems([])) }, [])
  return (
    <section>
      <BudgetHeader kick="Cuánto usaste de tu tope cada día" title="Historial diario" backTo="/budget" />
      {!items ? <SkeletonBlock h={200} /> : (
        <>
          {items.length === 0 && <p className="s1 px-4 py-5 text-[15px] text-muted">Mañana verás aquí cómo te fue hoy.</p>}
          {items.length > 1 && <section className="s1 p-4"><SnapshotStrip snapshots={items.slice(-7)} /></section>}
          <ul className="mt-4 s1 divide overflow-hidden in" style={{ ['--i' as string]: 1 }}>
            {[...items].reverse().map((s) => {
              const over = s.limit > 0 && s.spent > s.limit
              return (
                <li key={s.date} className="flex items-center justify-between gap-3 px-4 py-4">
                  <span className="text-[15px] text-text first-letter:uppercase">{new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(`${s.date}T12:00:00`))}</span>
                  <span className="num text-[13px]"><span className={cn('font-medium', over ? 'text-danger' : 'text-text')}>$ {nf.format(s.spent)}</span> <span className="text-muted">/ $ {nf.format(s.limit)}</span></span>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}
