import { EnvelopeTile, formatCop } from '@/shared/ui'
import type { CategoryBudgetStatusResponse } from '../types'

/** Category as an envelope. State comes from the engine's SemaphoreStatus, never from maths here. */
export function CategoryEnvelope({ category: c, onPress }: { category: CategoryBudgetStatusResponse; onPress?: () => void }) {
  const red = c.semaphoreStatus === 'RED'
  return (
    <EnvelopeTile
      name={c.categoryName} iconName={c.iconName} colorHex={c.colorHex}
      left={red ? 0 : 1 - c.consumedPercentage / 100}
      amount={c.availableAmount}
      detail={`quedan de ${formatCop(c.effectiveLimit)}`}
      status={red ? 'Agotado, reasigna saldo' : c.semaphoreStatus === 'YELLOW' ? 'Te queda poco' : undefined}
      locked={red}
      onPress={onPress}
    />
  )
}
