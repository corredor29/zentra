import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BudgetHeader, ReassignBudgetSheet, blockedCategoryIds, toReassignSources, toReassignTarget, useDashboard, useOverdraft } from '@/features/budgets'
import { AssignCategorySheet, PendingTray, useAccounts, useTransactions } from '@/features/transactions'
import { EmptyState, SkeletonBlock, formatCop, useSignals } from '@/shared/ui'
import { TransactionsTabs } from './TransactionsPage'

export default function PendingTransactionsPage() {
  const { push } = useSignals()
  const { state, pending, reconcile } = useTransactions()
  const dashboard = useDashboard()
  const [assignId, setAssignId] = useState<string | null>(null)
  const [reassignId, setReassignId] = useState<string | null>(null)
  const [params, setParams] = useSearchParams()
  // Deep link from list card: /transactions/pending?assign=<logId>
  useEffect(() => {
    const id = params.get('assign')
    if (id && pending.some((p) => p.logId === id)) { setAssignId(id); setParams({}, { replace: true }) }
  }, [params, pending, setParams])

  const accounts = useAccounts()
  const overdraft = useOverdraft()
  const items = dashboard.data?.categoryBudgets ?? []
  // No global "Varios": categories come from the period's category budgets.
  const categories = items.map((c) => ({ id: c.categoryId, name: c.categoryName, iconName: c.iconName }))
  const blocked = blockedCategoryIds(items)
  const tx = pending.find((p) => p.logId === assignId) ?? null
  const targetCat = items.find((c) => c.categoryId === reassignId)
  const target = targetCat ? toReassignTarget(targetCat) : null

  return (
    <section className="pb-8">
      <BudgetHeader kick={`Captura móvil · ${pending.length} ${pending.length === 1 ? 'pendiente' : 'pendientes'}`} title="Por clasificar" backTo="/transactions" />
      <TransactionsTabs pendingCount={pending.length} />
      {state === 'loading' ? <SkeletonBlock h={96} lines={2} />
        : pending.length === 0 ? <div className="mt-6"><EmptyState title="Todo clasificado" description="No tienes capturas pendientes." /></div>
        : (
          <>
            <p className="mt-4 px-1 text-[13px] text-muted">
              <span className="num text-text">{formatCop(pending.reduce((a, p) => a + p.extractedAmount, 0))}</span> ya descontado de tu tope diario · descuento preventivo aplicado hasta asignar categoría y cuenta.
            </p>
            <PendingTray className="mt-3" items={pending} onAssign={setAssignId} />
          </>
        )}

      <AssignCategorySheet
        open={!!tx}
        tx={tx}
        categories={categories}
        accounts={accounts}
        blockedCategoryIds={blocked}
        onReassign={(id) => { setAssignId(null); setReassignId(id) }}
        onAssign={async (input) => {
          const assign = async () => {
            await reconcile({
              notificationLogId: input.txId, financialAccountId: input.accountId,
              categoryId: input.categoryId, merchant: input.merchant, saveCategoryAsDefaultForMerchant: input.saveCategoryAsDefaultForMerchant,
            })
            push({ kind: 'MobilePaymentCaptured', tone: 'ok', title: 'Categoría asignada' })
          }
          try { await assign() } catch (e) {
            const retry = () => void assign().catch(() => push({ kind: 'MobilePaymentCaptured', tone: 'danger', title: 'No pudimos asignar la categoría' }))
            if (!overdraft.handle(e, retry)) throw e
          }
        }}
        onClose={() => setAssignId(null)}
      />
      {overdraft.sheet}
      <ReassignBudgetSheet
        open={!!target} target={target} sources={target ? toReassignSources(items, target.id) : []}
        onConfirm={dashboard.reassign} onClose={() => setReassignId(null)}
      />
    </section>
  )
}
