import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BudgetHeader, budgetsApi, useOverdraft } from '@/features/budgets'
import { BacklogList, CompleteActivityDialog, NewActivitySheet, WeekBoard, useWeekBoard, type ActivityItemResponse } from '@/features/productivity'
import { useAccounts } from '@/features/transactions'
import { ensureDefaultAccountId } from '@/shared/api/accounts'
import { ErrorState, LuListTodo, LuPlus, Money, SkeletonBlock, useSignals } from '@/shared/ui'

const range = (mondayIso: string) => {
  const start = new Date(`${mondayIso}T12:00:00`)
  const end = new Date(start.getTime() + 6 * 86_400_000)
  const m = new Intl.DateTimeFormat('es-CO', { month: 'short' }).format(end).replace('.', '')
  return `${start.getDate()} – ${end.getDate()} ${m}`
}

const headerButton = 'press tap grid size-11 shrink-0 place-items-center rounded-full s2 text-text'

export default function WeekPage() {
  const navigate = useNavigate()
  const { push } = useSignals()
  const { state, board, reload, complete, create, remove, moveToBacklog } = useWeekBoard()
  const [selected, setSelected] = useState<ActivityItemResponse | null>(null)
  const [creating, setCreating] = useState(false)
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const accounts = useAccounts()
  const overdraft = useOverdraft()
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date())
  const dailyMax = board?.days[0]?.maxAllowedMinutes

  useEffect(() => { void budgetsApi.listCategories().then(setCategories).catch(() => undefined) }, [])

  const finish = async (activity: ActivityItemResponse, accountId?: string) => {
    const hasCost = !!activity.reservedAmount
    await complete(activity.id, hasCost ? accountId ?? await ensureDefaultAccountId() : undefined)
    push({ kind: 'WeeklyActivitySynced', tone: 'ok', title: 'Actividad completada', body: hasCost ? 'Se registró el gasto.' : undefined })
  }

  return (
    <section className="flex flex-col">
      <BudgetHeader
        kick={board ? range(board.weekMondayDate) : undefined}
        title="Mi semana"
        action={
          <div className="flex gap-2">
            <button type="button" aria-label="Pendientes" onClick={() => navigate('/week/backlog')} className={headerButton}><LuListTodo className="size-5" /></button>
            <button type="button" aria-label="Nueva actividad" disabled={!board} onClick={() => setCreating(true)} className={headerButton}><LuPlus className="size-5 text-mint" /></button>
          </div>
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

          <WeekBoard className="mt-4" weekStart={board.weekMondayDate} days={board.days} dailyMaxWorkMinutes={dailyMax} today={today} onComplete={setSelected} />

          {board.backlogActivities.length > 0 && (
            <div className="mt-4">
              <p className="kick mb-2 px-1">Pendientes · <span className="num">{board.backlogActivities.length}</span></p>
              <BacklogList items={board.backlogActivities} limit={3} />
            </div>
          )}

          <NewActivitySheet
            open={creating} weekMondayDate={board.weekMondayDate} days={board.days} categories={categories}
            onCreate={create} onClose={() => setCreating(false)}
          />
        </>
      )}

      <CompleteActivityDialog
        activity={selected}
        accounts={accounts}
        onClose={() => setSelected(null)}
        onConfirm={async (activity, accountId) => {
          try { await finish(activity, accountId) } catch (e) {
            const retry = () => void finish(activity, accountId).catch(() => push({ kind: 'WeeklyActivitySynced', tone: 'danger', title: 'No pudimos completar la actividad' }))
            if (!overdraft.handle(e, retry)) throw e
          }
        }}
        onMoveToBacklog={(activity) => moveToBacklog(activity.id)}
        onDelete={(activity) => remove(activity.id)}
      />
      {overdraft.sheet}
    </section>
  )
}
