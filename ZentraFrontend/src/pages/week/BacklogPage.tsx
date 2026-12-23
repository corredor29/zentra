import { useState } from 'react'
import { BudgetHeader } from '@/features/budgets'
import { BacklogList, OverloadBadge, useWeekBoard, type ActivityItemResponse } from '@/features/productivity'
import { Pressable, Sheet, SkeletonBlock, cn } from '@/shared/ui'

export default function BacklogPage() {
  const { state, board, schedule } = useWeekBoard()
  const [item, setItem] = useState<ActivityItemResponse | null>(null)

  return (
    <section>
      <BudgetHeader backTo="/week" kick="Programa en tu semana" title="Pendientes" />
      {state === 'loading' || !board ? <SkeletonBlock h={56} lines={4} /> : <BacklogList items={board.backlogActivities} onSchedule={setItem} />}
      <Sheet open={!!item} onClose={() => setItem(null)} title={item ? `Programar "${item.title}"` : undefined}>
        {item && <p className="kick px-2 pb-3"><span className="num">{item.estimatedDurationMinutes} min</span> · elige un día</p>}
        <ul className="grid grid-cols-2 gap-2 px-2 pb-2">
          {board?.days.map((d) => (
            <li key={d.date}>
              <Pressable
                className={cn('s2 min-h-16 w-full flex-col items-start gap-1 px-3 py-2 text-left', d.isOverloaded && '!border-[var(--danger)]')}
                onPress={async () => { if (item) { await schedule(item.id, d.date); setItem(null) } }}
              >
                <span className="flex w-full items-center justify-between gap-1">
                  <span className="text-[15px] font-medium text-text">{d.dayName} <span className="num text-muted">{new Date(`${d.date}T12:00:00`).getDate()}</span></span>
                  <OverloadBadge minutes={d.totalPlannedMinutes} max={d.maxAllowedMinutes} isOverloaded={d.isOverloaded} />
                </span>
                <span className={cn('num text-[12px]', d.isOverloaded ? 'text-danger' : 'text-muted')}>{d.totalPlannedMinutes} de {d.maxAllowedMinutes} min</span>
              </Pressable>
            </li>
          ))}
        </ul>
      </Sheet>
    </section>
  )
}
