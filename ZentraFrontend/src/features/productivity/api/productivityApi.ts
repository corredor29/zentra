import { api } from '@/shared/api/http'
import { PRODUCTIVITY_PATHS } from '@/shared/api/paths'
import { useMocks } from '@/shared/lib/config'
import * as mock from './mockWeek'
import type { ActivityItemResponse, CompleteActivityRequest, WeeklyPlannerBoardResponse } from '../types'

/** Monday (YYYY-MM-DD) of the week containing `now`, in America/Bogota. */
export function currentWeekMonday(now = new Date()): string {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(now)
  const d = new Date(`${today}T12:00:00Z`)
  const dow = (d.getUTCDay() + 6) % 7 // 0 = Monday
  d.setUTCDate(d.getUTCDate() - dow)
  return d.toISOString().slice(0, 10)
}

/** POST /api/productivity/planner/schedule */
export interface SchedulePlannerRequest {
  activityId: string
  weekMondayDate: string
  /** Monday = 1 … Sunday = 7 (0 is invalid — NOT .NET DayOfWeek). */
  dayOfWeek: 1 | 2 | 3 | 4 | 5 | 6 | 7
  listSortOrder: number
  /** "HH:mm[:ss]" */
  specificStartTime?: string
}

export type ScheduleActivityInput = Omit<SchedulePlannerRequest, 'listSortOrder' | 'dayOfWeek'> & {
  dayOfWeek: number
  listSortOrder?: number
}

function toSchedule(input: ScheduleActivityInput): SchedulePlannerRequest {
  const d = Math.trunc(input.dayOfWeek)
  if (d < 1 || d > 7) throw new Error('Día inválido.')
  return { ...input, dayOfWeek: d as SchedulePlannerRequest['dayOfWeek'], listSortOrder: input.listSortOrder ?? 0 }
}

const real = {
  board: (weekMondayDate = currentWeekMonday()) => api.get<WeeklyPlannerBoardResponse>(PRODUCTIVITY_PATHS.planner(weekMondayDate)),
  backlog: () => api.get<ActivityItemResponse[]>(PRODUCTIVITY_PATHS.backlog),
  complete: (req: CompleteActivityRequest) => api.post<unknown>(PRODUCTIVITY_PATHS.completeActivity, req),
  schedule: (input: ScheduleActivityInput) => api.post<unknown>(PRODUCTIVITY_PATHS.schedule, toSchedule(input)),
}

const mocked: typeof real = {
  board: () => mock.fetchMockWeek(),
  backlog: () => mock.fetchMockWeek().then((b) => b.backlogActivities),
  complete: (req) => mock.mockCompleteActivity(req),
  schedule: async (input) => {
    const b = await mock.fetchMockWeek(0)
    const day = b.days.find((d) => d.dayOfWeek === input.dayOfWeek)
    if (day) await mock.mockScheduleBacklog(input.activityId, day.date)
  },
}

export const productivityApi: typeof real = useMocks ? mocked : real
