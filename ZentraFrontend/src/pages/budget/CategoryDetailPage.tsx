import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  BudgetHeader, ReassignBudgetSheet, budgetsApi, toReassignSources, toReassignTarget,
  type CategoryBudgetStatusResponse,
} from '@/features/budgets'
import { CategoryIconTile, EmptyState, HeroEnvelope, SkeletonBlock, categoryTone } from '@/shared/ui'

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })
const money = (v: number, always = false) => `${v < 0 ? '−' : always && v > 0 ? '+' : ''}$ ${nf.format(Math.abs(v))}`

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
  const rows: [string, string][] = [
    ['Asignado inicial', money(cat.initialAssignedLimit)],
    ['Reasignado (neto)', money(cat.netReallocatedAmount, true)],
    ['Límite efectivo', money(cat.effectiveLimit)],
    ['Gastado', money(cat.spentAmount)],
    ['Reservado en Semana', money(cat.committedInPlannerAmount)],
    ['Disponible', money(cat.availableAmount)],
  ]

  return (
    <section>
      <BudgetHeader
        kick="Sobre del mes"
        title={cat.categoryName}
        backTo="/budget"
        action={<CategoryIconTile iconName={cat.iconName} colorHex={cat.colorHex} size="lg" />}
      />
      <HeroEnvelope label={red ? 'Este sobre está vacío' : 'Te quedan'} amount={cat.availableAmount} tone={categoryTone(cat.colorHex)}>
        <p className="num text-[14px] font-semibold">Usaste {cat.consumedPercentage.toLocaleString('es-CO', { maximumFractionDigits: 1 })}% de {money(cat.effectiveLimit)}</p>
        <p className="mt-0.5 text-[14px] font-medium">{red ? 'Bloqueado hasta que reasignes saldo.' : status === 'YELLOW' ? 'Te queda poco: ve con cuidado.' : 'Vas en control.'}</p>
      </HeroEnvelope>
      <dl className="mt-4 s1 divide overflow-hidden in" style={{ ['--i' as string]: 1 }}>
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3 px-4 py-4">
            <dt className="text-[14px] text-muted">{label}</dt>
            <dd className="num text-[15px] font-bold text-text">{value}</dd>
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
