import type { ActivityItemResponse, CompleteActivityRequest, DayColumnPlannerResponse, WeeklyPlannerBoardResponse } from '../types'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const MAX = 480

const act = (id: string, title: string, minutes: number, extra: Partial<ActivityItemResponse> = {}): ActivityItemResponse => ({
  id, title, estimatedDurationMinutes: minutes, isCompleted: false, isFinanciallyExecuted: false, subtasks: [], tags: [], ...extra,
})

type DaySeed = { name: string; date: string; planned: number; overloaded: boolean; activities: ActivityItemResponse[] }

// totalPlannedMinutes includes items not listed (meetings, etc.) — values are "API output".
const seed: DaySeed[] = [
  { name: 'Lun', date: '2026-11-02', planned: 240, overloaded: false, activities: [act('a1', 'Revisar presupuesto', 30)] },
  { name: 'Mar', date: '2026-11-03', planned: 520, overloaded: true, activities: [act('a2', 'Sprint Zentra', 360), act('a3', 'Cena equipo', 90, { reservedAmount: 60_000, budgetCategoryId: 'cat_restaurants', budgetCategoryName: 'Restaurantes' })] },
  { name: 'Mié', date: '2026-11-04', planned: 300, overloaded: false, activities: [act('a4', 'Gimnasio', 60, { reservedAmount: 90_000, budgetCategoryName: 'Salud' })] },
  { name: 'Jue', date: '2026-11-05', planned: 410, overloaded: false, activities: [] },
  { name: 'Vie', date: '2026-11-06', planned: 180, overloaded: false, activities: [act('a5', 'Pagar moto', 15, { reservedAmount: 520_000, linkedDebtInstallmentId: 'inst_moto_9', linkedInstallmentLabel: '9/36' })] },
  { name: 'Sáb', date: '2026-11-07', planned: 0, overloaded: false, activities: [] },
  { name: 'Dom', date: '2026-11-08', planned: 60, overloaded: false, activities: [] },
]

const buildDays = (): DayColumnPlannerResponse[] =>
  seed.map((d, i) => ({
    dayOfWeek: i + 1, dayName: d.name, date: d.date, totalPlannedMinutes: d.planned, maxAllowedMinutes: MAX, isOverloaded: d.overloaded,
    totalCommittedMoneyThatDay: d.activities.filter((a) => !a.isCompleted).reduce((s, a) => s + (a.reservedAmount ?? 0), 0),
    activities: d.activities,
  }))

let board: WeeklyPlannerBoardResponse = {
  weekMondayDate: '2026-11-02',
  totalMoneyCommittedInWeek: 670_000,
  days: buildDays(),
  backlogActivities: [
    act('b1', 'Comprar regalo mamá', 60, { reservedAmount: 150_000 }),
    act('b2', 'Leer contrato arriendo', 45),
    act('b3', 'Curso inglés', 90),
  ],
}

export const fetchMockWeek = (delayMs = 400) => wait(delayMs).then(() => structuredClone(board))

/** SIMULATES BACKEND: complete activity → creates tx / pays installment, frees commitment. */
export async function mockCompleteActivity(req: CompleteActivityRequest) {
  await wait(500)
  let paid = 0
  board = {
    ...board,
    days: board.days.map((d) => {
      const activities = d.activities.map((a) => {
        if (a.id !== req.activityId) return a
        paid = a.reservedAmount ?? 0
        return { ...a, isCompleted: true, isFinanciallyExecuted: paid > 0 }
      })
      return { ...d, activities, totalCommittedMoneyThatDay: activities.filter((a) => !a.isCompleted).reduce((s, a) => s + (a.reservedAmount ?? 0), 0) }
    }),
  }
  board = { ...board, totalMoneyCommittedInWeek: Math.max(0, board.totalMoneyCommittedInWeek - paid) }
}

/** SIMULATES BACKEND: schedule backlog item onto a day. Overload flag stays from API seed (not recomputed client-side). */
export async function mockScheduleBacklog(activityId: string, date: string) {
  await wait(300)
  const item = board.backlogActivities.find((a) => a.id === activityId)
  if (!item) return
  board = {
    ...board,
    backlogActivities: board.backlogActivities.filter((a) => a.id !== activityId),
    days: board.days.map((d) => d.date !== date ? d : {
      ...d,
      activities: [...d.activities, { ...item, weekMondayDate: board.weekMondayDate, dayOfWeek: d.dayOfWeek }],
      totalPlannedMinutes: d.totalPlannedMinutes + item.estimatedDurationMinutes,
      isOverloaded: d.totalPlannedMinutes + item.estimatedDurationMinutes > d.maxAllowedMinutes, // server-side rule simulated
      totalCommittedMoneyThatDay: d.totalCommittedMoneyThatDay + (item.reservedAmount ?? 0),
    }),
    totalMoneyCommittedInWeek: board.totalMoneyCommittedInWeek + (item.reservedAmount ?? 0),
  }
}
