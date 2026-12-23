import { useParams } from 'react-router-dom'
import { BudgetHeader } from '@/features/budgets'
import { CreditCardPanel, ExtraPaymentChooser, InstallmentRow, useDebtDetail } from '@/features/debts-and-goals'
import { EmptyState, ErrorState, SkeletonBlock, formatCop } from '@/shared/ui'

export default function DebtDetailPage() {
  const { id } = useParams()
  const { state, data, reload } = useDebtDetail(id)
  const debt = data?.debt
  return (
    <section className="pb-40">
      <BudgetHeader kick={debt?.debtTypeCode} title={debt?.creditorName ?? 'Detalle de deuda'} backTo="/debts" />
      {state === 'loading' && <div className="space-y-3"><SkeletonBlock h={24 * 4} /><SkeletonBlock h={56 * 4} /></div>}
      {state === 'error' && <ErrorState message="No pudimos cargar esta información." onRetry={reload} />}
      {state === 'ready' && !debt && <EmptyState title="Deuda no encontrada" description="Puede que ya esté saldada o eliminada." />}
      {state === 'ready' && debt && (
        <>
          <section className="in">
            <p className="kick">Saldo pendiente</p>
            <p className="display mt-2 text-[44px]">{formatCop(debt.remainingBalance)}</p>
          </section>
          {debt.debtTypeCode === 'CREDIT_CARD' ? (
            <>
              <div className="mt-6"><CreditCardPanel debt={debt} profile={data.card} /></div>
              {/* Saldo extracto / pago mínimo: not in CreditCardProfileResponse (API pendiente). */}
            </>
          ) : (
            <>
              <div className="mt-6"><ExtraPaymentChooser debtId={debt.id} editable
                currentCount={debt.totalInstallments - debt.paidInstallmentsCount} /></div>
              <p className="kick mt-8">Cuotas</p>
              {data.installments.length
                ? <ul className="mt-2 s1 divide overflow-hidden">{data.installments.map((it) => <InstallmentRow key={it.id} installment={it} total={debt.totalInstallments} />)}</ul>
                : <p className="mt-2 text-[13px] text-muted">Sin plan de cuotas.</p>}
            </>
          )}
        </>
      )}
    </section>
  )
}
