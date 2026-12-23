import { useState } from 'react'
import { BudgetHeader } from '@/features/budgets'
import { BacklogList, DeleteActivityButton, OverloadBadge, useWeekBoard, type ActivityItemResponse } from '@/features/productivity'
import { ErrorState, Pressable, Sheet, SkeletonBlock, cn } from '@/shared/ui'

export default function BacklogPage() {
  const { state, board, reload, schedule, remove } = useWeekBoard()
  const [item, setItem] = useState<ActivityItemResponse | null>(null)
  const [error, setError] = useState<string>()

  const open = (activity: ActivityItemResponse) => { setError(undefined); setItem(activity) }
  const scheduleOn = async (date: string) => {
    if (!item) return
    try { await schedule(item.id, date); setItem(null) } catch (e) {
      setError(e instanceof Error ? e.message : 'No pudimos programar la actividad.')
    }
  }

  return (
    <section>
      <BudgetHeader backTo="/week" kick="Programa en tu semana" title="Pendientes" />
      {state === 'error' ? <ErrorState message="No pudimos cargar tus pendientes." onRetry={reload} />
        : !board ? <SkeletonBlock h={56} lines={4} />
        : <BacklogList items={board.backlogActivities} onSchedule={open} />}
      <Sheet open={!!item} onClose={() => setItem(null)} title={item ? `Programar "${item.title}"` : undefined}>
        {item && <p className="kick px-2 pb-3"><span className="num">{item.estimatedDurationMinutes} min</span> · elige un día</p>}
        <ul className="grid grid-cols-2 gap-2 px-2 pb-2">
          {board?.days.map((d) => (
            <li key={d.date}>
              <Pressable
                className={cn('s2 min-h-16 w-full flex-col items-start gap-1 px-3 py-2 text-left', d.isOverloaded && '!border-[var(--danger)]')}
                onPress={() => void scheduleOn(d.date)}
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
        {error && <p role="alert" className="px-2 pb-2 text-[13px] text-danger">{error}</p>}
        {item && <DeleteActivityButton key={item.id} onDelete={async () => { await remove(item.id); setItem(null) }} onError={setError} />}
      </Sheet>
    </section>
  )
}
