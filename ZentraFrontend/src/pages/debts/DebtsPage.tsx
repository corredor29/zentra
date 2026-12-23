import type { CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { BudgetHeader } from '@/features/budgets'
import { CreditCardPanel, DebtList, ExtraPaymentChooser, GoalCard, resolveStatus, useDebtsOverview } from '@/features/debts-and-goals'
import { EmptyState, ErrorState, LuPlus, SkeletonBlock, formatCop } from '@/shared/ui'

const i = (n: number) => ({ ['--i' as string]: n }) as CSSProperties

export default function DebtsPage() {
  const navigate = useNavigate()
  const { state, data, reload } = useDebtsOverview()
  const cards = data?.debts.filter((d) => d.debtTypeCode === 'CREDIT_CARD') ?? []
  const loans = data?.debts.filter((d) => d.debtTypeCode !== 'CREDIT_CARD') ?? []
  // Extra payment showcased on the first amortized, non-overdue debt (mock: Davivienda).
  const extraTarget = loans.find((d) => resolveStatus(d.nextDueDate, d.isSettled) !== 'OVERDUE') ?? loans[0]
  const kick = data ? `${data.debts.length} deuda${data.debts.length === 1 ? '' : 's'} · ${data.goals.length} meta${data.goals.length === 1 ? '' : 's'}` : undefined
  const total = formatCop(data?.totalRemaining ?? 0, 'never').replace(/^\$\s*/, '')

  return (
    <section className="pb-40">
      <BudgetHeader kick={kick} title="Deudas y metas" action={
        // TODO: create debt/goal sheet not designed yet — button is a no-op placeholder.
        <button type="button" className="press tap grid size-11 place-items-center rounded-full s2" aria-label="Nueva deuda o meta" title="Próximamente"><LuPlus className="size-5" /></button>
      } />
      {state === 'loading' && <div className="space-y-3"><SkeletonBlock h={24 * 4} /><SkeletonBlock h={56 * 4} /><SkeletonBlock h={40 * 4} /></div>}
      {state === 'error' && <ErrorState message="No pudimos cargar esta información." onRetry={reload} />}
      {state === 'ready' && data && (
        <>
          <section className="in">
            <p className="kick">Total deuda</p>
            <p className="display mt-2 text-[56px]"><span className="text-[24px] text-muted">$ </span>{total}</p>
            {data.debtFreeLabel && <p className="mt-2 text-[13px] text-muted">Libre de deudas en <span className="text-text">{data.debtFreeLabel}</span> · avalancha</p>}
          </section>
          {cards.map((c, k) => <div key={c.id} className="mt-6"><CreditCardPanel debt={c} profile={data.cardProfiles[c.id]} onClick={() => navigate(`/debts/${c.id}`)} style={i(1 + k)} /></div>)}
          {loans.length > 0 && <div className="mt-3"><DebtList debts={loans} onSelect={(id) => navigate(`/debts/${id}`)} style={i(2)} /></div>}
          {extraTarget && (
            <div className="mt-3">
              <ExtraPaymentChooser debtId={extraTarget.id} currentCount={extraTarget.totalInstallments - extraTarget.paidInstallmentsCount} />
            </div>
          )}
          {!data.debts.length && <EmptyState title="Sin deudas activas" description="Cuando registres una deuda aparecerá aquí." />}
          <p className="kick mt-8">Metas</p>
          <div className="mt-2 space-y-3">
            {data.goals.map((g) => <GoalCard key={g.id} goal={g} onClick={() => navigate(`/goals/${g.id}`)} />)}
            {!data.goals.length && <p className="text-[13px] text-muted">Aún no tienes metas de ahorro.</p>}
          </div>
        </>
      )}
    </section>
  )
}
