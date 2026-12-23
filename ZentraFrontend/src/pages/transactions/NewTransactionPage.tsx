import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { invalidate } from '@/shared/api/invalidation'
import { useMocks } from '@/shared/lib/config'
import { BudgetHeader, ReassignBudgetSheet, blockedCategoryIds, budgetsApi, mockRegisterSpend, toReassignSources, toReassignTarget, useDashboard, useOverdraft } from '@/features/budgets'
import { QuickAddForm, transactionsApi, type QuickAddValues } from '@/features/transactions'
import { SkeletonBlock, useSignals } from '@/shared/ui'


export default function NewTransactionPage() {
  const navigate = useNavigate()
  const { push } = useSignals()
  const { state, data, reassign } = useDashboard()
  const [reassignCategoryId, setReassignCategoryId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const items = useMemo(() => data?.categoryBudgets ?? [], [data])
  const categories = items.map((c) => ({ id: c.categoryId, name: c.categoryName, icon: c.iconName }))
  const blocked = blockedCategoryIds(items)
  const targetCategory = items.find((c) => c.categoryId === reassignCategoryId)
  const target = targetCategory ? toReassignTarget(targetCategory) : null
  // Stable reference: the sheet resets the typed amount when its sources change.
  const sources = useMemo(() => (reassignCategoryId ? toReassignSources(items, items.find((c) => c.categoryId === reassignCategoryId)?.categoryBudgetId ?? '') : []), [items, reassignCategoryId])

  const overdraft = useOverdraft()

  const handleSave = async (values: QuickAddValues) => {
    setSaving(true)
    try {
      const period = await budgetsApi.getCurrentPeriod()
      await transactionsApi.create({ ...values, monthlyPeriodId: period.id })
      if (useMocks) await mockRegisterSpend(values.categoryId, values.amount) // real API recalculates + emits DailyLimitUpdated
      invalidate('transactions', 'dashboard')
    } catch (e) {
      setSaving(false)
      if (overdraft.handle(e, () => void handleSave(values))) return
      push({ kind: 'DailyLimitUpdated', tone: 'danger', title: 'No pudimos registrar el gasto', body: e instanceof Error ? e.message : undefined })
      return
    }
    setSaving(false)
    push({ kind: 'DailyLimitUpdated', tone: 'ok', title: 'Gasto registrado' })
    navigate('/', { replace: true })
  }

  return (
    <section>
      <BudgetHeader kick="Nuevo movimiento" title="Registrar gasto" backTo="/transactions" />
      {state === 'loading' ? (
        <SkeletonBlock h={56} lines={5} />
      ) : (
        <QuickAddForm categories={categories} blockedCategoryIds={blocked} onSave={handleSave} onReassign={setReassignCategoryId} saving={saving} />
      )}
      <ReassignBudgetSheet open={!!target} target={target} sources={sources} onConfirm={reassign} onClose={() => setReassignCategoryId(null)} />
      {overdraft.sheet}
    </section>
  )
}
