import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BudgetHeader } from '@/features/budgets'
import { BacklogList, CompleteActivityDialog, WeekBoard, useWeekBoard, type ActivityItemResponse } from '@/features/productivity'
import { ErrorState, LuListTodo, Money, SkeletonBlock, useSignals } from '@/shared/ui'

const range = (mondayIso: string) => {
  const start = new Date(`${mondayIso}T12:00:00`)
  const end = new Date(start.getTime() + 6 * 86_400_000)
  const m = new Intl.DateTimeFormat('es-CO', { month: 'short' }).format(end).replace('.', '')
  return `${start.getDate()} – ${end.getDate()} ${m}`
}

export default function WeekPage() {
  const navigate = useNavigate()
  const { push } = useSignals()
  const { state, board, reload, complete } = useWeekBoard()
  const [completing, setCompleting] = useState<ActivityItemResponse | null>(null)
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date())
  const dailyMax = board?.days[0]?.maxAllowedMinutes

  return (
    <section className="flex flex-col">
      <BudgetHeader
        kick={board ? range(board.weekMondayDate) : undefined}
        title="Mi semana"
        action={
          <button type="button" aria-label="Pendientes" onClick={() => navigate('/week/backlog')} className="press tap grid size-11 shrink-0 place-items-center rounded-full s2 text-text">
            <LuListTodo className="size-5" />
          </button>
        }
      />

      {state === 'loading' && <div className="flex flex-col gap-3"><SkeletonBlock h={72} /><SkeletonBlock h={280} /></div>}
      {state === 'error' && <ErrorState message="No pudimos cargar tu semana." onRetry={reload} />}

      {state === 'ready' && board && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <div className="s1 px-4 py-3">
              <p className="kick">Comprometido</p>
              <p className="num mt-1 text-[18px] font-medium text-text"><Money value={board.totalMoneyCommittedInWeek} /></p>
            </div>
            <div className="s1 px-4 py-3">
              <p className="kick">Tope trabajo / día</p>
              <p className="num mt-1 text-[18px] font-medium text-text">{dailyMax ?? '—'} min</p>
            </div>
          </div>

          <WeekBoard className="mt-4" weekStart={board.weekMondayDate} days={board.days} dailyMaxWorkMinutes={dailyMax} today={today} onComplete={setCompleting} />

          {board.backlogActivities.length > 0 && (
            <div className="mt-4">
              <p className="kick mb-2 px-1">Pendientes · <span className="num">{board.backlogActivities.length}</span></p>
              <BacklogList items={board.backlogActivities} limit={3} />
            </div>
          )}
        </>
      )}

      <CompleteActivityDialog
        activity={completing}
        onClose={() => setCompleting(null)}
        onConfirm={async (a) => {
          await complete(a.id)
          push({ kind: 'WeeklyActivitySynced', tone: 'ok', title: 'Actividad completada', body: a.reservedAmount ? 'Se registró el gasto.' : undefined })
        }}
      />
    </section>
  )
}
