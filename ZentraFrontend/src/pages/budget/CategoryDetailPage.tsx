import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useInvalidation } from '@/shared/api/invalidation'
import {
  BudgetHeader, ReassignBudgetSheet, budgetsApi, toReassignSources, toReassignTarget,
  type CategoryBudgetStatusResponse,
} from '@/features/budgets'
import { CategoryIconTile, ConfirmButton, EmptyState, HeroEnvelope, MoneyField, Sheet, SkeletonBlock, categoryTone, useSubmit } from '@/shared/ui'

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })
const money = (v: number, always = false) => `${v < 0 ? '−' : always && v > 0 ? '+' : ''}$ ${nf.format(Math.abs(v))}`

export default function CategoryDetailPage() {
  const { id = '' } = useParams()
  const [cat, setCat] = useState<CategoryBudgetStatusResponse | null>()
  const [all, setAll] = useState<CategoryBudgetStatusResponse[]>([])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)

  const load = () => Promise.all([budgetsApi.getCategory(id), budgetsApi.getDashboard()]).then(([c, d]) => { setCat(c); setAll(d.categoryBudgets) })
  useEffect(() => { void load() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  useInvalidation(['budgets'], () => { void load() })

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
    ...(cat.reservedForFixedExpenses ? [['Apartado para gastos fijos', money(cat.reservedForFixedExpenses)] as [string, string]] : []),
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
      <button type="button" onClick={() => setEditing(true)} className="cta2 press mt-3 min-h-12 w-full text-[15px]">Editar sobre</button>
      <Sheet open={editing} onClose={() => setEditing(false)} title={`Sobre de ${cat.categoryName}`}><EnvelopeForm cat={cat} onDone={() => setEditing(false)} /></Sheet>
      <ReassignBudgetSheet
        open={open && red} target={target} sources={toReassignSources(all, target.id)}
        onConfirm={async (input) => { await budgetsApi.reassign(input); await load() }}
        onClose={() => setOpen(false)}
      />
    </section>
  )
}

function EnvelopeForm({ cat, onDone }: { cat: CategoryBudgetStatusResponse; onDone: () => void }) {
  const navigate = useNavigate()
  const [limit, setLimit] = useState(cat.initialAssignedLimit)
  const save = useSubmit(async () => {
    await budgetsApi.upsertCategoryBudget({ categoryId: cat.categoryId, initialAssignedLimit: limit, alertThresholdPercent: cat.alertThresholdPercent }); onDone()
  }, 'No pudimos guardar el sobre.')
  const remove = useSubmit(async () => { await budgetsApi.removeCategoryBudget(cat.categoryBudgetId); navigate('/budget', { replace: true }) }, 'No pudimos quitar el sobre.')
  const error = save.error ?? remove.error
  return (
    <form className="space-y-3 px-2 pb-2" onSubmit={(e) => { e.preventDefault(); void save.submit() }}>
      <MoneyField label="Dinero del mes" value={limit} onValue={setLimit} />
      {error && <p role="alert" className="px-1 text-[13px] text-danger">{error}</p>}
      <button type="submit" disabled={save.saving} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{save.saving ? 'Guardando…' : 'Guardar'}</button>
      <ConfirmButton label="Quitar el sobre de este mes" confirmLabel="Toca otra vez para quitarlo" disabled={remove.saving} onConfirm={() => void remove.submit()} />
    </form>
  )
}
