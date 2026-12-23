import { useMemo, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AssignCategorySheet, BudgetHeader, CategoryBudgetRow, FreeCashflowMeter, ReassignBudgetSheet,
  toReassignSources, toReassignTarget, useBudgetPeriod,
} from '@/features/budgets'
import { EmptyCTA, EmptyPoster, EmptyRail, ErrorState, LuCalendar, LuPlus, SkeletonBlock } from '@/shared/ui'

const i = (n: number) => ({ ['--i' as string]: n }) as CSSProperties

export default function BudgetPage() {
  const navigate = useNavigate()
  const { state, data, reload, reassign, period, incomes } = useBudgetPeriod()
  const [reassignId, setReassignId] = useState<string | null>(null)
  const [assignOpen, setAssignOpen] = useState(false)

  const categories = useMemo(() => data?.categoryBudgets ?? [], [data])
  const assignedIds = useMemo(() => categories.map((c) => c.categoryId), [categories])
  const targetCat = categories.find((c) => c.categoryId === reassignId)
  const target = targetCat && targetCat.semaphoreStatus === 'RED' ? toReassignTarget(targetCat) : null
  const sources = target ? toReassignSources(categories, target.id) : []
  const ordered = [...categories].sort((a, b) => Number(b.semaphoreStatus === 'RED') - Number(a.semaphoreStatus === 'RED'))

  const y = period?.year ?? data?.year
  const m = period?.month ?? data?.month
  const monthName = y && m ? new Intl.DateTimeFormat('es-CO', { month: 'long' }).format(new Date(y, m - 1, 1)) : ''
  const open = period ? period.status === 'OPEN' : true
  const kick = monthName ? `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)} ${y} · ${open ? 'abierto' : 'cerrado'}` : undefined
  const monthCap = monthName ? `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)}` : 'Este mes'
  const free = data?.unassignedFreeCashFlow

  if (state === 'empty' || (state === 'ready' && categories.length === 0)) {
    return (
      <div className="relative -mx-4 -mt-4 flex min-h-[calc(100dvh-180px)] flex-col overflow-x-clip px-5">
        <BudgetHeader
          kick={kick}
          title="Presupuesto"
          action={
            <button type="button" onClick={() => navigate('/budget/snapshots')} className="press tap grid size-11 place-items-center rounded-full s2" aria-label="Historial diario">
              <LuCalendar className="size-5" />
            </button>
          }
        />
        <EmptyPoster
          word="CERO"
          outlineIndex={1}
          ariaLabel="Cero"
          rail={
            <>
              <EmptyRail label={`PRESUPUESTO${y && m ? ` · ${String(m).padStart(2, '0')}/${y}` : ''}`} />
              <div className="mt-2 flex items-baseline justify-between in" style={i(1)}>
                <span className="empty-stat">Periodo <em>{open ? 'abierto' : 'cerrado'}</em></span>
                <span className="empty-stat">Categorías · 0</span>
              </div>
            </>
          }
          kicker="SIN SOBRES"
        >
          <div className="empty-hair mt-5 in" style={i(5)} />
          <div className="empty-split mt-5 in" style={i(6)}>
            <div>
              <p className="empty-sub">{monthCap} no tiene categorías asignadas. Sin sobres no hay semáforo ni tope diario útil.</p>
              <p className="empty-hint mt-3">
                {free != null
                  ? `Tienes $ ${free.toLocaleString('es-CO')} sin asignar. Abre el setup, confirma el periodo y reparte cada peso.`
                  : 'Abre el setup: confirma el periodo, registra ingresos y asigna la primera categoría.'}
              </p>
            </div>
            <div className="text-right">
              <p className="d-40 num text-muted/40">0</p>
              <p className="meta mt-1">Categorías</p>
            </div>
          </div>
          <EmptyCTA
            label="Crear presupuesto"
            onPress={() => navigate('/budget/setup')}
            icon="arrow"
            secondary={{ label: 'Ir a ingresos', onPress: () => navigate('/budget/incomes') }}
          />
        </EmptyPoster>
      </div>
    )
  }

  return (
    <section className="pb-40">
      <BudgetHeader
        kick={kick}
        title="Presupuesto"
        action={
          <button type="button" onClick={() => navigate('/budget/snapshots')} className="press tap grid size-11 place-items-center rounded-full s2" aria-label="Historial diario">
            <LuCalendar className="size-5" />
          </button>
        }
      />

      {state === 'loading' && <SkeletonBlock h={200} rounded="lg" />}
      {state !== 'loading' && data && (
        <FreeCashflowMeter
          unassignedFreeCashFlow={data.unassignedFreeCashFlow}
          totalExpectedIncome={data.totalExpectedIncome}
          totalAssigned={data.totalAssignedToBudgets}
          totalDebtInstallments={data.totalDebtInstallmentsThisMonth}
          totalSavingsGoals={data.totalSavingsGoalsThisMonth}
        />
      )}

      <div className="mt-3 flex gap-2 scroll-x in" style={i(1)}>
        <span className="pill p-mint">Categorías <span className="num">{categories.length}</span></span>
        <Link to="/budget/incomes" className="pill p-mute press">Ingresos{incomes && <> <span className="num">{incomes.length}</span></>}</Link>
        <Link to="/budget/snapshots" className="pill p-mute press">Historial diario</Link>
        <Link to="/budget/setup" className="pill p-mute press">Configurar</Link>
      </div>

      <div className="mt-4">
        {state === 'loading' && <SkeletonBlock h={96} lines={4} />}
        {state === 'error' && <ErrorState message="No pudimos cargar tus categorías." onRetry={reload} />}
        {state === 'ready' && (
          <>
            <ul className="s1 divide overflow-hidden in" style={i(2)}>
              {ordered.map((c) => (
                <CategoryBudgetRow
                  key={c.categoryBudgetId}
                  category={{ id: c.categoryId, name: c.categoryName, iconName: c.iconName, colorHex: c.colorHex }}
                  assigned={c.effectiveLimit}
                  spent={c.spentAmount + c.committedInPlannerAmount}
                  health={c.semaphoreStatus}
                  consumedPercentage={c.consumedPercentage}
                  available={c.availableAmount}
                  onSelect={() => navigate(`/budget/categories/${c.categoryId}`)}
                  onReassign={c.semaphoreStatus === 'RED' ? () => setReassignId(c.categoryId) : undefined}
                />
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setAssignOpen(true)}
              className="press mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-[14px] border border-[color:var(--accent)]/35 bg-transparent text-[15px] font-medium text-mint in"
              style={i(3)}
            >
              <LuPlus className="size-4" />
              Agregar categoría
            </button>
          </>
        )}
      </div>

      <ReassignBudgetSheet open={!!target} target={target} sources={sources} onConfirm={reassign} onClose={() => setReassignId(null)} />
      <AssignCategorySheet
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        assignedIds={assignedIds}
        ensurePeriod
        onAssigned={async () => { await reload() }}
      />
    </section>
  )
}