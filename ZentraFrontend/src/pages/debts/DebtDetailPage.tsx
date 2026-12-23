import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { BudgetHeader, budgetsApi } from '@/features/budgets'
import { CreditCardPanel, DEBT_TYPE_LABEL, InstallmentRow, useDebtDetail } from '@/features/debts-and-goals'
import { transactionsApi } from '@/features/transactions'
import { invalidate } from '@/shared/api/invalidation'
import { EmptyState, ErrorState, HeroEnvelope, Sheet, SkeletonBlock, formatCop, useSignals, useSubmit } from '@/shared/ui'

export default function DebtDetailPage() {
  const { id } = useParams()
  const { state, data, reload } = useDebtDetail(id)
  const { push } = useSignals()
  const [paying, setPaying] = useState(false)
  const debt = data?.debt
  const next = data?.installments.find((i) => !i.isPaid)

  const { saving, error, submit } = useSubmit(async () => {
    if (!debt || !next) return
    const period = await budgetsApi.getCurrentPeriod()
    // Registering the expense also settles the installment.
    await transactionsApi.create({
      monthlyPeriodId: period.id, amount: next.totalInstallmentAmount, debtInstallmentId: next.id,
      merchant: `Cuota ${next.installmentNumber} · ${debt.creditorName}`,
    })
    setPaying(false)
    push({ kind: 'DailyLimitUpdated', tone: 'ok', title: 'Cuota pagada' })
    invalidate('transactions', 'dashboard')
    await reload()
  }, 'No pudimos registrar el pago.')
  return (
    <section>
      <BudgetHeader kick={debt ? DEBT_TYPE_LABEL[debt.debtTypeCode] : undefined} title={debt?.creditorName ?? 'Detalle de deuda'} backTo="/debts" />
      {state === 'loading' && <div className="space-y-3"><SkeletonBlock h={24 * 4} /><SkeletonBlock h={56 * 4} /></div>}
      {state === 'error' && <ErrorState message="No pudimos cargar esta información." onRetry={reload} />}
      {state === 'ready' && !debt && <EmptyState title="Deuda no encontrada" description="Puede que ya esté saldada o eliminada." />}
      {state === 'ready' && debt && (
        <>
          <HeroEnvelope label="Te falta pagar" amount={debt.remainingBalance}>
            {debt.totalInstallments > 0
              ? <p className="num text-[14px] font-medium">{data.installments.filter((it) => it.isPaid).length} de {debt.totalInstallments} cuotas pagadas</p>
              : <p className="text-[14px] font-medium">{DEBT_TYPE_LABEL[debt.debtTypeCode]}</p>}
          </HeroEnvelope>
          {debt.debtTypeCode === 'CREDIT_CARD' ? (
            <>
              <div className="mt-6"><CreditCardPanel debt={debt} profile={data.card} /></div>
              {/* Saldo extracto / pago mínimo: not in CreditCardProfileResponse (API pendiente). */}
            </>
          ) : (
            <>
              {next && (
                <button type="button" onClick={() => setPaying(true)} className="cta press mt-4 h-14 w-full text-[16px]">
                  Pagar cuota {next.installmentNumber} · <span className="num">{formatCop(next.totalInstallmentAmount)}</span>
                </button>
              )}
              <h2 className="h-sec mt-8">Cuotas</h2>
              {data.installments.length
                ? <ul className="mt-2 s1 divide overflow-hidden">{data.installments.map((it) => <InstallmentRow key={it.id} installment={it} total={debt.totalInstallments} />)}</ul>
                : <p className="mt-2 text-[13px] text-muted">Sin plan de cuotas.</p>}
            </>
          )}
        </>
      )}
      <Sheet open={paying && !!next} onClose={() => setPaying(false)} title={next ? `Pagar cuota ${next.installmentNumber}` : undefined}>
        {next && (
          <div className="px-2 pb-2">
            <p className="text-[13px] text-muted">Se registrará una salida de <span className="num text-text">{formatCop(next.totalInstallmentAmount)}</span> de tu cuenta. No descuenta de tus categorías: la cuota ya está apartada en tu presupuesto.</p>
            {error && <p role="alert" className="mt-3 text-[13px] text-danger">{error}</p>}
            <button type="button" disabled={saving} onClick={() => void submit()} className="cta press mt-4 h-14 w-full text-[16px] disabled:opacity-60">{saving ? 'Registrando…' : 'Confirmar pago'}</button>
          </div>
        )}
      </Sheet>
    </section>
  )
}
