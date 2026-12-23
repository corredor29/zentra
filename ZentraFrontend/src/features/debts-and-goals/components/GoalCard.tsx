import { EnvelopeTile, formatCop } from '@/shared/ui'
import type { SavingsGoal } from '../types'

/** A goal fills up: the note rises as you save. */
export function GoalCard({ goal: g, onClick }: { goal: SavingsGoal; onClick?: () => void }) {
  return (
    <EnvelopeTile
      name={g.itemName} iconName="piggy" colorHex="#10B981"
      left={g.progressPercentage / 100} amount={g.currentSavedAmount}
      detail={`de ${formatCop(g.totalTargetCost)}, ${Math.round(g.progressPercentage)}%`}
      status={g.isAchieved ? 'Meta cumplida' : undefined}
      onPress={onClick}
    />
  )
}
