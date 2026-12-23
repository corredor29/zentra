import type { Milestone } from '../types'

export function MilestoneTrack({ progress, target, milestones, large }: { progress: number; target: number; milestones: Milestone[]; large?: boolean }) {
  const pos = (m: Milestone) => (target ? Math.min(100, (m.targetAmount / target) * 100) : 0)
  return (
    <>
      <div className={`relative mt-4 rounded-full bg-[var(--line2)] ${large ? 'h-1.5' : 'h-1'}`}>
        <div className="absolute inset-y-0 left-0 rounded-full bg-mint" style={{ width: `${Math.min(100, progress)}%` }} />
        {milestones.map((m, k) => (
          <span key={m.id ?? k} title={m.milestoneName} className={`absolute -top-1 size-3 -translate-x-1/2 rounded-full ring-4 ring-[var(--s1)] ${m.isReached ? 'bg-mint' : 'border border-[var(--line2)] bg-s2'}`} style={{ left: `${pos(m)}%` }} />
        ))}
      </div>
      {milestones.length > 0 && (
        <div className="relative mt-3 h-4 text-[11px] text-muted">
          {milestones.map((m, k) => <span key={m.id ?? k} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${pos(m)}%` }}>{m.milestoneName}</span>)}
        </div>
      )}
    </>
  )
}
