import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { BudgetHeader, budgetsApi } from '@/features/budgets'
import { monthYear, useGoalDetail } from '@/features/debts-and-goals'
import { transactionsApi } from '@/features/transactions'
import { invalidate } from '@/shared/api/invalidation'
import { EmptyState, ErrorState, HeroEnvelope, MoneyField, Sheet, SkeletonBlock, formatCop, useSignals, useSubmit } from '@/shared/ui'

export default function GoalDetailPage() {
  const { id } = useParams()
  const { state, data: g, reload } = useGoalDetail(id)
  const { push } = useSignals()
  const [depositing, setDepositing] = useState(false)
  const [amount, setAmount] = useState(0)
  const deposit = useSubmit(async () => {
    if (!g) return
    const period = await budgetsApi.getCurrentPeriod()
    await transactionsApi.create({ monthlyPeriodId: period.id, amount, savingsGoalId: g.id, merchant: `Ahorro · ${g.itemName}` })
    setDepositing(false); setAmount(0)
    push({ kind: 'DailyLimitUpdated', tone: 'ok', title: 'Abono registrado' })
    invalidate('transactions', 'dashboard')
    await reload()
  }, 'No pudimos registrar el abono.')
  return (
    <section>
      <BudgetHeader kick="Meta de ahorro" title={g?.itemName ?? 'Detalle de meta'} backTo="/debts" />
      {state === 'loading' && <SkeletonBlock h={48 * 4} />}
      {state === 'error' && <ErrorState message="No pudimos cargar esta información." onRetry={reload} />}
      {state === 'ready' && !g && <EmptyState title="Meta no encontrada" description="Puede que ya no exista." />}
      {state === 'ready' && g && (
        <>
          <HeroEnvelope label="Llevas ahorrado" amount={g.currentSavedAmount} tone={{ bg: '#0F7A4C', ink: '#FFFFFF' }}>
            <p className="text-[14px] font-medium">{g.isAchieved ? 'Meta cumplida' : <>Te faltan <b className="num">{formatCop(g.remainingAmount)}</b>{g.desiredPurchaseDate && ` para ${monthYear(g.desiredPurchaseDate)}`}</>}</p>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-black/30"><div className="h-full rounded-full bg-[var(--paper)]" style={{ width: `${Math.min(100, g.progressPercentage)}%` }} /></div>
            <p className="num mt-1.5 text-[13px] font-semibold">{Math.round(g.progressPercentage)}% de {formatCop(g.totalTargetCost)}</p>
          </HeroEnvelope>
          {!g.isAchieved && <button type="button" onClick={() => setDepositing(true)} className="cta press mt-4 h-14 w-full text-[16px]">Abonar</button>}
          <section className="mt-4 s1 grid grid-cols-2 gap-2 p-4">
            <div><p className="kick">Objetivo</p><p className="num mt-1 text-[16px]">{formatCop(g.totalTargetCost)}</p></div>
            <div><p className="kick">Cuenta</p><p className="mt-1 text-[14px]">{g.holdingAccountName || '—'}</p></div>
          </section>
          {g.milestones.length > 0 && (
            <><h2 className="h-sec mt-8">Hitos</h2>
            <ul className="mt-2 s1 divide overflow-hidden">{g.milestones.map((m, k) => (
              <li key={m.id ?? k} className="flex items-center justify-between px-4 py-3"><span className="text-[14px]">{m.milestoneName}</span>
                <span className="flex items-center gap-2"><span className="num text-[13px] text-muted">{formatCop(m.targetAmount)}</span><span className={`pill ${m.isReached ? 'p-ok' : 'p-warn'}`}>{m.isReached ? 'Logrado' : 'Pendiente'}</span></span></li>
            ))}</ul></>
          )}
        </>
      )}
      <Sheet open={depositing} onClose={() => setDepositing(false)} title="Abonar a la meta">
        <form onSubmit={(e) => { e.preventDefault(); if (amount > 0) void deposit.submit() }} className="space-y-4 px-2 pb-2">
          <MoneyField label="Monto" value={amount} onValue={setAmount} hint="No descuenta de tus categorías: el ahorro ya está apartado en tu presupuesto." />
          {deposit.error && <p role="alert" className="text-[13px] text-danger">{deposit.error}</p>}
          <button type="submit" disabled={amount <= 0 || deposit.saving} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{deposit.saving ? 'Registrando…' : 'Registrar abono'}</button>
        </form>
      </Sheet>
    </section>
  )
}
