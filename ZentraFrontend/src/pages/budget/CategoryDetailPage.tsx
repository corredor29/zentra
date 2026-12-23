import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  BudgetHeader, ReassignBudgetSheet, budgetsApi, toReassignSources, toReassignTarget,
  type CategoryBudgetStatusResponse,
} from '@/features/budgets'
import { CategoryIconTile, EmptyState, LuLock, SkeletonBlock } from '@/shared/ui'

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })
const money = (v: number, always = false) => `${v < 0 ? '−' : always && v > 0 ? '+' : ''}$ ${nf.format(Math.abs(v))}`

export default function CategoryDetailPage() {
  const { id = '' } = useParams()
  const [cat, setCat] = useState<CategoryBudgetStatusResponse | null>()
  const [all, setAll] = useState<CategoryBudgetStatusResponse[]>([])
  const [open, setOpen] = useState(false)

  const load = () => Promise.all([budgetsApi.getCategory(id), budgetsApi.getDashboard()]).then(([c, d]) => { setCat(c); setAll(d.categoryBudgets) })
  useEffect(() => { void load() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (cat === undefined) return <section><BudgetHeader kick="Presupuesto" title="Categoría" backTo="/budget" /><SkeletonBlock h={160} rounded="lg" /></section>
  if (cat === null) return <section><BudgetHeader kick="Presupuesto" title="Categoría" backTo="/budget" /><EmptyState title="Categoría no encontrada" /></section>

  const status = cat.semaphoreStatus
  const red = status === 'RED'
  const target = toReassignTarget(cat)
  const color = cat.colorHex || 'var(--accent)'
  const rows: [string, string][] = [
    ['Asignado inicial', money(cat.initialAssignedLimit)],
    ['Reasignado (neto)', money(cat.netReallocatedAmount, true)],
    ['Límite efectivo', money(cat.effectiveLimit)],
    ['Gastado', money(cat.spentAmount)],
    ['Comprometido en Mi semana', money(cat.committedInPlannerAmount)],
    ['Disponible', money(cat.availableAmount)],
  ]

  return (
    <section className="pb-40">
      <BudgetHeader
        kick="Presupuesto · categoría"
        title={cat.categoryName}
        backTo="/budget"
        action={<CategoryIconTile iconName={cat.iconName} colorHex={cat.colorHex} size="lg" />}
      />
      <section className="s1 edge p-5 in">
        <div className="flex items-center justify-between">
          <p className="kick">Consumido</p>
          {red && <LuLock className="size-4 text-danger" aria-label="Bloqueada" />}
        </div>
        <p className="display mt-2 text-[52px] text-text">{cat.consumedPercentage.toLocaleString('es-CO', { maximumFractionDigits: 1 })}<span className="text-[24px] text-muted">%</span></p>
        <div className="track mt-4"><b style={{ transform: `scaleX(${Math.max(0, Math.min(cat.consumedPercentage / 100, 1))})`, background: color }} /></div>
        <div className="mt-3">
          {status === 'GREEN' && <span className="pill p-ok"><i />En control</span>}
          {status === 'YELLOW' && <span className="pill p-warn"><i />Atento · Te quedan <span className="num">{money(cat.availableAmount)}</span></span>}
          {red && <span className="pill p-danger"><i />Llegaste al 100%</span>}
        </div>
      </section>
      <dl className="mt-4 s1 divide overflow-hidden in" style={{ ['--i' as string]: 1 }}>
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3 px-4 py-4">
            <dt className="text-[13px] text-muted">{label}</dt>
            <dd className="num text-[15px] font-medium text-text">{value}</dd>
          </div>
        ))}
      </dl>
      {red && (
        <button type="button" onClick={() => setOpen(true)} className="cta press mt-5 h-14 w-full text-[16px]">Reasignar desde otra categoría</button>
      )}
      <ReassignBudgetSheet
        open={open && red} target={target} sources={toReassignSources(all, target.id)}
        onConfirm={async (input) => { await budgetsApi.reassign(input); await load() }}
        onClose={() => setOpen(false)}
      />
    </section>
  )
}
