import { useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { BudgetHeader } from '@/features/budgets'
import { CreditCardPanel, DebtList, GoalCard, NewDebtOrGoalSheet, useDebtsOverview } from '@/features/debts-and-goals'
import { invalidate } from '@/shared/api/invalidation'
import { EmptyState, ErrorState, LuPlus, SkeletonBlock, HeroEnvelope } from '@/shared/ui'

const i = (n: number) => ({ ['--i' as string]: n }) as CSSProperties

export default function DebtsPage() {
  const navigate = useNavigate()
  const { state, data, reload } = useDebtsOverview()
  const [creating, setCreating] = useState(false)
  const cards = data?.debts.filter((d) => d.debtTypeCode === 'CREDIT_CARD') ?? []
  const loans = data?.debts.filter((d) => d.debtTypeCode !== 'CREDIT_CARD') ?? []
  const kick = data ? `${data.debts.length} deuda${data.debts.length === 1 ? '' : 's'} · ${data.goals.length} meta${data.goals.length === 1 ? '' : 's'}` : undefined

  return (
    <section>
      <BudgetHeader kick={kick} title="Deudas y metas" backTo="/settings" action={
        <button type="button" className="iconbtn press" aria-label="Nueva deuda o meta" onClick={() => setCreating(true)}><LuPlus className="size-5" /></button>
      } />
      {state === 'loading' && <div className="space-y-3"><SkeletonBlock h={24 * 4} /><SkeletonBlock h={56 * 4} /><SkeletonBlock h={40 * 4} /></div>}
      {state === 'error' && <ErrorState message="No pudimos cargar esta información." onRetry={reload} />}
      {state === 'ready' && data && (
        <>
          {data.debts.length > 0 && (
            <HeroEnvelope label="Debes en total" amount={data.totalRemaining ?? 0}>
              <p className="text-[14px] font-medium">{data.debtFreeLabel ? <>Quedas libre de deudas en <b>{data.debtFreeLabel}</b></> : 'Cada cuota que pagas baja este número.'}</p>
            </HeroEnvelope>
          )}
          {cards.map((c, k) => <div key={c.id} className="mt-6"><CreditCardPanel debt={c} profile={data.cardProfiles[c.id]} onClick={() => navigate(`/debts/${c.id}`)} style={i(1 + k)} /></div>)}
          {loans.length > 0 && <div className="mt-4"><DebtList debts={loans} onSelect={(id) => navigate(`/debts/${id}`)} /></div>}
          {!data.debts.length && <EmptyState title="Sin deudas activas" description="Cuando registres una deuda aparecerá aquí." />}
          <h2 className="h-sec mt-8">Metas de ahorro</h2>
          <div className="env-grid mt-3">
            {data.goals.map((g) => <GoalCard key={g.id} goal={g} onClick={() => navigate(`/goals/${g.id}`)} />)}
            {!data.goals.length && <p className="col-span-full text-[14px] text-muted">Aún no tienes metas de ahorro.</p>}
          </div>
        </>
      )}
      <NewDebtOrGoalSheet open={creating} onCreated={() => { invalidate('dashboard'); void reload() }} onClose={() => setCreating(false)} />
    </section>
  )
}
