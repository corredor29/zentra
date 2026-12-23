import type { AsyncState } from '@/shared/ui'
import { CategoryIconTile, EmptyState, ErrorState, Money, ProgressBar, SkeletonBlock, StatusPill, cn } from '@/shared/ui'
import type { CategoryBudgetStatusResponse } from '../types'

export type CategorySemaphoreItem = Pick<
  CategoryBudgetStatusResponse,
  'categoryId' | 'categoryName' | 'iconName' | 'colorHex' | 'semaphoreStatus' | 'consumedPercentage' | 'spentAmount' | 'effectiveLimit' | 'availableAmount'
>

export interface CategorySemaphoreProps {
  items: CategorySemaphoreItem[]
  state: AsyncState
  onSelect?: (categoryId: string) => void
  /** RED rows show a "Reasignar" CTA (hard-block at 100%). */
  onReassign?: (categoryId: string) => void
  onRetry?: () => void
  className?: string
}


/**
 * Paints ONLY API `semaphoreStatus` + `consumedPercentage`. No client-side color/threshold math.
 */
export function CategorySemaphore({ items, state, onSelect, onReassign, onRetry, className }: CategorySemaphoreProps) {
  if (state === 'loading') return <SkeletonBlock h={56} lines={4} />
  if (state === 'error') return <ErrorState message="No pudimos cargar tus categorías." onRetry={onRetry} />
  if (state === 'empty' || items.length === 0) return <EmptyState title="Sin categorías" description="Crea tu presupuesto para ver el semáforo." />

  return (
    <ul className={cn('divide-y divide-line overflow-hidden rounded-md border border-line bg-card', className)}>
      {items.map((item) => {
        const status = item.semaphoreStatus
        const label =
          status === 'YELLOW' ? undefined : status === 'RED' ? 'Excedido' : 'En control'
        return (
          <li key={item.categoryId}>
            <button
              type="button"
              onClick={() => onSelect?.(item.categoryId)}
              className="flex min-h-14 w-full flex-col gap-2 px-4 pt-3 pb-3 text-left transition-transform duration-[var(--duration-micro)] active:scale-[.98]"
            >
              <div className="flex w-full items-center gap-3">
                <CategoryIconTile iconName={item.iconName} colorHex={item.colorHex} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-medium text-ink">{item.categoryName}</p>
                  <p className="text-xs text-muted">
                    <Money value={item.spentAmount} size="sm" muted /> de <Money value={item.effectiveLimit} size="sm" muted />
                    {' · '}<span className="num">{item.consumedPercentage.toLocaleString('es-CO', { maximumFractionDigits: 0 })}%</span>
                  </p>
                </div>
                <StatusPill health={status} label={label} />
              </div>
              <ProgressBar value={item.consumedPercentage / 100} health={status} label={`${item.categoryName} consumido`} />
              {status === 'YELLOW' && (
                <p className="text-xs text-warn">Atento · Te quedan <Money value={item.availableAmount} size="sm" className="!text-warn font-semibold" /></p>
              )}
            </button>
            {status === 'RED' && (
              <div className="flex items-center gap-2 px-4 pb-3">
                <p className="flex-1 text-xs text-danger">Llegaste al 100%. Puedes reasignar desde otra categoría</p>
                {onReassign && (
                  <button
                    type="button"
                    onClick={() => onReassign(item.categoryId)}
                    className="min-h-11 shrink-0 rounded-sm bg-danger-soft px-3 text-sm font-semibold text-danger transition-transform duration-[var(--duration-micro)] active:scale-[.98]"
                  >
                    Reasignar
                  </button>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
