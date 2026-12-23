import { useParams } from 'react-router-dom'
import { BudgetHeader } from '@/features/budgets'
import { GoalCard, monthYear, useGoalDetail } from '@/features/debts-and-goals'
import { EmptyState, ErrorState, SkeletonBlock, formatCop } from '@/shared/ui'

export default function GoalDetailPage() {
  const { id } = useParams()
  const { state, data: g, reload } = useGoalDetail(id)
  return (
    <section className="pb-40">
      <BudgetHeader kick="Meta de ahorro" title={g?.itemName ?? 'Detalle de meta'} backTo="/debts" />
      {state === 'loading' && <SkeletonBlock h={48 * 4} />}
      {state === 'error' && <ErrorState message="No pudimos cargar esta información." onRetry={reload} />}
      {state === 'ready' && !g && <EmptyState title="Meta no encontrada" description="Puede que ya no exista." />}
      {state === 'ready' && g && (
        <>
          <section className="in">
            <p className="kick">Ahorrado</p>
            <p className="display mt-2 text-[44px]">{formatCop(g.currentSavedAmount)}</p>
            <p className="mt-2 text-[13px] text-muted">{g.isAchieved ? 'Meta cumplida' : <>Faltan <span className="num text-text">{formatCop(g.remainingAmount)}</span></>}{g.desiredPurchaseDate && ` · ${monthYear(g.desiredPurchaseDate)}`}</p>
          </section>
          <div className="mt-6"><GoalCard goal={g} large /></div>
          <section className="mt-3 s1 grid grid-cols-2 gap-2 p-4">
            <div><p className="kick">Objetivo</p><p className="num mt-1 text-[16px]">{formatCop(g.totalTargetCost)}</p></div>
            <div><p className="kick">Cuenta</p><p className="mt-1 text-[14px]">{g.holdingAccountName || '—'}</p></div>
          </section>
          {g.milestones.length > 0 && (
            <><p className="kick mt-8">Hitos</p>
            <ul className="mt-2 s1 divide overflow-hidden">{g.milestones.map((m, k) => (
              <li key={m.id ?? k} className="flex items-center justify-between px-4 py-3"><span className="text-[14px]">{m.milestoneName}</span>
                <span className="flex items-center gap-2"><span className="num text-[13px] text-muted">{formatCop(m.targetAmount)}</span><span className={`pill ${m.isReached ? 'p-ok' : 'p-warn'}`}><i />{m.isReached ? 'Logrado' : 'Pendiente'}</span></span></li>
            ))}</ul></>
          )}
        </>
      )}
    </section>
  )
}
