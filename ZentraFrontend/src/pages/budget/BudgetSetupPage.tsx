import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AssignCategorySheet, BudgetHeader, budgetsApi, currentYearMonth, type MonthlyPeriodDashboardResponse } from '@/features/budgets'
import { invalidate } from '@/shared/api/invalidation'
import { SkeletonBlock } from '@/shared/ui'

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
    <section>
      <BudgetHeader kick={label} title="Crear presupuesto" backTo="/budget" />

      <ol className="space-y-3">
        <li className="s1 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="kick">Paso 1</p>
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

        <li className="s1 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="kick">Paso 2</p>
              <p className="mt-1 text-[16px] font-semibold tracking-[-0.02em]">Ingresos del mes</p>
              <p className="meta mt-1">
                {hasIncomes
                  ? `Esperas $ ${nf.format(dash?.totalExpectedIncome ?? 0)}`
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
            className={`${hasIncomes ? 'cta2' : 'cta'} press mt-4 h-12 w-full text-[15px]`}
          >
            {hasIncomes ? 'Revisar ingresos' : 'Agregar ingresos'}
          </button>
        </li>

        <li className="s1 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="kick">Paso 3</p>
              <p className="mt-1 text-[16px] font-semibold tracking-[-0.02em]">Llena tus sobres</p>
              <p className="meta mt-1">
                {hasCategories
                  ? `${dash?.categoryBudgets.length} ${dash?.categoryBudgets.length === 1 ? 'sobre' : 'sobres'}, te quedan $ ${nf.format(dash?.unassignedFreeCashFlow ?? 0)}`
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
            <button type="button" onClick={() => navigate('/budget')} className="press mt-1 min-h-11 w-full text-center text-[14px] font-semibold text-mint">
              Ir al presupuesto
            </button>
          )}
        </li>
      </ol>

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