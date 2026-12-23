import type { CSSProperties } from 'react'
import { formatCop } from '@/shared/ui'
import { monthYear } from '../lib'
import type { SavingsGoal } from '../types'
import { MilestoneTrack } from './MilestoneTrack'

export interface GoalCardProps { goal: SavingsGoal; onClick?: () => void; large?: boolean; style?: CSSProperties }

export function GoalCard({ goal: g, onClick, large, style }: GoalCardProps) {
  const Tag = onClick ? 'button' : 'section'
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick} className={`press block w-full s1 text-left in ${large ? 'p-5' : 'p-4'}`} style={style}>
      <div className="flex justify-between gap-2">
        <p className={large ? 'text-[20px] font-semibold' : 'text-[15px] font-medium'}>{g.itemName}</p>
        <span className={`num mono ${large ? 'text-[17px]' : 'text-[13px]'}`}>{Math.round(g.progressPercentage)}%</span>
      </div>
      <p className="num mt-1 text-[12px] text-muted">{formatCop(g.currentSavedAmount)} de {formatCop(g.totalTargetCost)}{g.desiredPurchaseDate && ` · ${monthYear(g.desiredPurchaseDate)}`}</p>
      <MilestoneTrack progress={g.progressPercentage} target={g.totalTargetCost} milestones={g.milestones} large={large} />
    </Tag>
  )
}
