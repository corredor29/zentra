import type { CategoryBudgetStatusResponse, ReassignSource, ReassignTarget } from '../types'

/** Hard-block (UI layer): trust API status only. */
export const isBlocked = (c: Pick<CategoryBudgetStatusResponse, 'semaphoreStatus'>) => c.semaphoreStatus === 'RED'

export const blockedCategoryIds = (items: CategoryBudgetStatusResponse[]) => items.filter(isBlocked).map((c) => c.categoryId)

/** Deficit = amount consumed beyond the effective limit (0 when exactly at 100%). */
export function toReassignTarget(c: CategoryBudgetStatusResponse): ReassignTarget {
  const deficit = Math.max(0, c.spentAmount + c.committedInPlannerAmount - c.effectiveLimit)
  return { id: c.categoryBudgetId, name: c.categoryName, deficit }
}

export function toReassignSources(items: CategoryBudgetStatusResponse[], targetId: string): ReassignSource[] {
  return items
    .filter((c) => c.categoryBudgetId !== targetId && c.availableAmount > 0)
    .map((c) => ({ id: c.categoryBudgetId, name: c.categoryName, available: c.availableAmount }))
}
