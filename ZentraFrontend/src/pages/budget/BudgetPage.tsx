import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AssignCategorySheet, BudgetHeader, CategoryEnvelope, CopyMonthOffer, FreeCashflowMeter, ReassignBudgetSheet,
  toReassignSources, toReassignTarget, useBudgetPeriod,
} from '@/features/budgets'
import { EmptyEnvelope, ErrorState, LuPlus, SkeletonBlock, formatCop } from '@/shared/ui'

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

  const isEmpty = state === 'empty' || (state === 'ready' && categories.length === 0)

  return (
    <section>
      <BudgetHeader kick={kick} title="Presupuesto" />

      {isEmpty && <CopyMonthOffer period={period} onStartOver={() => navigate('/budget/setup')} fallback={(
        <EmptyEnvelope
          title={`${monthCap} aún no tiene sobres`}
          description={free ? `Tienes ${formatCop(free)} sin repartir. Asígnalos a tus categorías para ver tu tope diario.` : 'Registra tus ingresos y repártelos entre tus categorías para ver tu tope diario.'}
          action={{ label: 'Crear presupuesto', onPress: () => navigate('/budget/setup') }}
          secondary={{ label: 'Ir a ingresos', onPress: () => navigate('/budget/incomes') }}
        />
      )} />}

      {state === 'loading' && <><SkeletonBlock h={240} rounded="lg" /><div className="env-grid mt-6">{[0, 1, 2, 3].map((k) => <SkeletonBlock key={k} h={118} rounded="lg" />)}</div></>}
      {state === 'error' && <ErrorState message="No pudimos cargar tus categorías." onRetry={reload} />}

      {!isEmpty && state === 'ready' && data && (
        <>
          <FreeCashflowMeter
            unassignedFreeCashFlow={data.unassignedFreeCashFlow}
            totalExpectedIncome={data.totalExpectedIncome}
            totalAssigned={data.totalAssignedToBudgets}
            totalDebtInstallments={data.totalDebtInstallmentsThisMonth}
            totalSavingsGoals={data.totalSavingsGoalsThisMonth}
          />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Link to="/budget/incomes" className="cta2 press flex min-h-12 items-center justify-center px-3 text-[14px]">Ingresos{incomes ? ` (${incomes.length})` : ''}</Link>
            <Link to="/budget/snapshots" className="cta2 press flex min-h-12 items-center justify-center px-3 text-[14px]">Historial diario</Link>
          </div>

          <div className="mt-7 flex items-center justify-between">
            <h2 className="h-sec">{categories.length === 1 ? '1 sobre' : `${categories.length} sobres`}</h2>
            <button type="button" onClick={() => setAssignOpen(true)} className="press tap flex items-center gap-1 text-[14px] font-semibold text-mint"><LuPlus className="size-4" />Agregar sobre</button>
          </div>
          <ul className="env-grid mt-1">
            {ordered.map((c) => (
              <li key={c.categoryBudgetId}>
                <CategoryEnvelope category={c} onPress={() => navigate(`/budget/categories/${c.categoryId}`)} />
                {c.semaphoreStatus === 'RED' && <button type="button" onClick={() => setReassignId(c.categoryId)} className="cta2 press mt-2 min-h-11 w-full text-[14px]">Reasignar</button>}
              </li>
            ))}
          </ul>
        </>
      )}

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