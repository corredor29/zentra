import { useEffect, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { AssignCategorySheet, BudgetHeader, budgetsApi, currentYearMonth, type MonthlyPeriodDashboardResponse } from '@/features/budgets'
import { invalidate } from '@/shared/api/invalidation'
import { SkeletonBlock } from '@/shared/ui'

const i = (n: number) => ({ ['--i' as string]: n }) as CSSProperties
const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

function monthLabel(year: number, month: number) {
  const name = new Intl.DateTimeFormat('es-CO', { month: 'long' }).format(new Date(year, month - 1, 1))
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`
}

export default function BudgetSetupPage() {
  const navigate = useNavigate()
  const { year, month } = currentYearMonth()
  const label = monthLabel(year, month)

  const [dash, setDash] = useState<MonthlyPeriodDashboardResponse>()
  const [opening, setOpening] = useState(false)
  const [openError, setOpenError] = useState<string>()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [catalogReady, setCatalogReady] = useState(false)

  const load = () => budgetsApi.getDashboard()
    .then(setDash)
    .catch(() => setDash(undefined))

  useEffect(() => { void load() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    void budgetsApi.listCategories().then(() => setCatalogReady(true)).catch(() => setCatalogReady(true))
  }, [])

  const periodReady = Boolean(dash?.periodId)
  const hasIncomes = (dash?.totalExpectedIncome ?? 0) > 0
  const hasCategories = (dash?.categoryBudgets.length ?? 0) > 0
  const assignedIds = dash?.categoryBudgets.map((c) => c.categoryId) ?? []

  const openPeriod = async () => {
    setOpening(true)
    setOpenError(undefined)
    try {
      const d = await budgetsApi.openOrGetDashboard()
      setDash(d)
      invalidate('dashboard', 'budgets')
    } catch {
      setOpenError('No pudimos abrir el periodo. Revisa la conexión e inténtalo de nuevo.')
    } finally {
      setOpening(false)
    }
  }

  return (
    <section className="pb-40">
      <BudgetHeader kick="Presupuesto · setup" title="Crear presupuesto" backTo="/budget" />

      <p className="meta in" style={i(0)}>Prepara el sobre de {label}: periodo → ingresos → primera categoría.</p>

      <ol className="mt-4 space-y-3">
        <li className="s1 edge p-4 in" style={i(1)}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="meta !text-mint">01 · Periodo</p>
              <p className="mt-1 text-[16px] font-semibold tracking-[-0.02em]">{label}</p>
              <p className="meta mt-1">
                {periodReady
                  ? 'Periodo del mes abierto y listo para usar.'
                  : 'Aún no hay periodo del mes. Ábrelo para empezar a presupuestar.'}
              </p>
            </div>
            <span className={`pill ${periodReady ? 'p-ok' : 'p-mute'}`}>{periodReady ? 'Listo' : 'Pendiente'}</span>
          </div>
          {!periodReady && (
            <button type="button" disabled={opening} onClick={openPeriod} className="cta press mt-4 h-12 w-full text-[15px] disabled:opacity-50">
              {opening ? 'Abriendo…' : `Abrir periodo · ${label}`}
            </button>
          )}
          {openError && <p className="mt-3 text-[13px] text-danger">{openError}</p>}
        </li>

        <li className="s1 edge p-4 in" style={i(2)}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="meta !text-mint">02 · Ingresos</p>
              <p className="mt-1 text-[16px] font-semibold tracking-[-0.02em]">Esperado del mes</p>
              <p className="meta mt-1">
                {hasIncomes
                  ? `Total esperado $ ${nf.format(dash?.totalExpectedIncome ?? 0)}`
                  : 'Registra salario u otras fuentes para saber cuánto repartir.'}
              </p>
            </div>
            <span className={`pill ${hasIncomes ? 'p-ok' : 'p-mute'}`}>{hasIncomes ? 'Listo' : 'Pendiente'}</span>
          </div>
          <button
            type="button"
            onClick={async () => {
              if (!periodReady) await openPeriod()
              navigate('/budget/incomes')
            }}
            className="cta press mt-4 h-12 w-full text-[15px]"
          >
            {hasIncomes ? 'Revisar ingresos' : 'Agregar ingresos'}
          </button>
        </li>

        <li className="s1 edge p-4 in" style={i(3)}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="meta !text-mint">03 · Categorías</p>
              <p className="mt-1 text-[16px] font-semibold tracking-[-0.02em]">Asigna el primer sobre</p>
              <p className="meta mt-1">
                {hasCategories
                  ? `${dash?.categoryBudgets.length} categoría(s) · libre $ ${nf.format(dash?.unassignedFreeCashFlow ?? 0)}`
                  : 'Elige una categoría y define un tope mensual para ese sobre.'}
              </p>
            </div>
            <span className={`pill ${hasCategories ? 'p-ok' : 'p-mute'}`}>{hasCategories ? 'Listo' : 'Pendiente'}</span>
          </div>
          {!catalogReady ? (
            <SkeletonBlock h={48} className="mt-4" rounded="lg" />
          ) : (
            <button type="button" onClick={() => setSheetOpen(true)} className="cta press mt-4 h-12 w-full text-[15px]">
              {hasCategories ? 'Asignar otra categoría' : 'Asignar primera categoría'}
            </button>
          )}
          {hasCategories && (
            <button type="button" onClick={() => navigate('/budget')} className="mt-3 w-full text-center text-[13px] font-medium text-mint">
              Ir al presupuesto
            </button>
          )}
        </li>
      </ol>

      <p className="meta mt-6 in" style={i(4)}>
        Completa periodo, ingresos y al menos una categoría para ver tu presupuesto del mes.
      </p>

      <AssignCategorySheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        assignedIds={assignedIds}
        ensurePeriod
        onAssigned={async (categoryId) => {
          invalidate('dashboard', 'budgets')
          navigate(`/budget/categories/${categoryId}`)
        }}
      />
    </section>
  )
}