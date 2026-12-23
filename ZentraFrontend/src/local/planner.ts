import { openPeriod, periodOfDay, today, watchingBudgets } from './budget'
import { RuleError, addDays, found, isDay, mondayOf, newId, requireAmount, requireInt, requireText, sum } from './core'
import type { Activity, Tx } from './db'
import { register } from './money'

type Body = Record<string, unknown>
const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

const view = (tx: Tx, a: Activity) => ({
  id: a.id, title: a.title, detailedNotes: a.notes, estimatedDurationMinutes: a.minutes, cognitiveLoadLevel: a.load, isCompleted: a.isCompleted,
  weekMondayDate: a.schedule?.monday ?? null, dayOfWeek: a.schedule?.dayOfWeek ?? null, listSortOrder: a.schedule?.order ?? null, specificStartTime: a.schedule?.startTime ?? null,
  reservedAmount: a.cost?.amount ?? null, budgetCategoryId: a.cost?.categoryId ?? null, budgetCategoryName: tx.get('categories', a.cost?.categoryId)?.name ?? null,
  linkedDebtInstallmentId: a.cost?.installmentId ?? null, isFinanciallyExecuted: !!a.cost?.transactionId, subtasks: [], tags: [],
})
const get = (tx: Tx, id: unknown) => found(tx.get('activities', String(id)), 'La actividad no existe.')

function scheduleFrom(body: Body): Activity['schedule'] {
  if (!body.weekMondayDate || !body.dayOfWeek) return null
  if (!isDay(body.weekMondayDate) || mondayOf(body.weekMondayDate) !== body.weekMondayDate) throw new RuleError('La semana debe empezar en lunes.')
  return { monday: body.weekMondayDate, dayOfWeek: requireInt(body.dayOfWeek, 'El día', 1, 7), order: Math.max(1, Number(body.listSortOrder ?? 1)), startTime: body.specificStartTime ? String(body.specificStartTime) : null }
}

export const backlog = (tx: Tx) => tx.list('activities', (a) => !a.isCompleted && !a.schedule).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((a) => view(tx, a))

export function board(tx: Tx, monday: string) {
  if (!isDay(monday)) throw new RuleError('La fecha de la semana no es válida.')
  const maxAllowedMinutes = periodOfDay(tx, monday)?.dailyMaxWorkMinutes ?? 480
  const week = tx.list('activities', (a) => a.schedule?.monday === monday)
  const days = DAY_NAMES.map((dayName, k) => {
    const activities = week.filter((a) => a.schedule!.dayOfWeek === k + 1).sort((a, b) => a.schedule!.order - b.schedule!.order || a.createdAt.localeCompare(b.createdAt))
    const totalPlannedMinutes = sum(activities, (a) => a.minutes)
    return {
      dayOfWeek: k + 1, dayName, date: addDays(monday, k), totalPlannedMinutes, maxAllowedMinutes, isOverloaded: totalPlannedMinutes > maxAllowedMinutes,
      totalCommittedMoneyThatDay: sum(activities.filter((a) => a.cost && !a.cost.transactionId), (a) => a.cost!.amount), activities: activities.map((a) => view(tx, a)),
    }
  })
  return { weekMondayDate: monday, totalMoneyCommittedInWeek: sum(days, (d) => d.totalCommittedMoneyThatDay), days, backlogActivities: backlog(tx) }
}

export function createActivity(tx: Tx, body: Body) {
  const cost = body.reservedAmount
    ? { categoryId: found(tx.get('categories', String(body.budgetCategoryId)), 'Elige la categoría del gasto.').id, amount: requireAmount(body.reservedAmount, 'El costo'), installmentId: null, transactionId: null }
    : null
  return watchingBudgets(tx, () => view(tx, tx.put('activities', {
    id: newId(), title: requireText(body.title, 'El título', 180), notes: String(body.detailedNotes ?? ''), minutes: requireInt(body.estimatedDurationMinutes ?? 30, 'La duración', 1, 1440),
    load: requireInt(body.cognitiveLoadLevel ?? 2, 'La carga', 1, 3), isCompleted: false, createdAt: tx.now.toISOString(), schedule: scheduleFrom(body), cost,
  })))
}

export const schedule = (tx: Tx, body: Body) => watchingBudgets(tx, () => view(tx, tx.put('activities', { ...get(tx, body.activityId), schedule: scheduleFrom(body) })))
export const toBacklog = (tx: Tx, id: string) => { tx.put('activities', { ...get(tx, id), schedule: null }) }
export const removeActivity = (tx: Tx, id: string) => tx.remove('activities', get(tx, id).id)

export function complete(tx: Tx, body: Body) {
  const activity = get(tx, body.activityId)
  if (activity.isCompleted) return view(tx, activity)
  return watchingBudgets(tx, () => {
    let cost = activity.cost
    if (cost && !cost.transactionId) {
      if (!body.financialAccountIdForPayment) throw new RuleError('Elige la cuenta con la que pagaste.')
      const [year, month] = today(tx).split('-').map(Number)
      const amount = body.actualPaidAmount ? requireAmount(body.actualPaidAmount, 'El monto') : cost.amount
      // Released first: its own reservation must not count against the expense it turns into.
      tx.put('activities', { ...activity, isCompleted: true })
      const expense = register(tx, {
        monthlyPeriodId: openPeriod(tx, year, month).id, financialAccountId: body.financialAccountIdForPayment, description: `Actividad completada: ${activity.title}`.slice(0, 200), totalAmount: amount, isInflow: false,
        categorySplits: [{ categoryId: cost.categoryId, allocatedAmount: amount }], debtInstallmentId: cost.installmentId,
      })
      cost = { ...cost, transactionId: expense.id }
    }
    return view(tx, tx.put('activities', { ...activity, isCompleted: true, cost }))
  })
}
