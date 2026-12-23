import { api } from '@/shared/api/http'
import { PRODUCTIVITY_PATHS } from '@/shared/api/paths'
import type { ActivityItemResponse, CompleteActivityRequest, CreateActivityInput, WeeklyPlannerBoardResponse } from '../types'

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
  return { ...input, dayOfWeek: d as SchedulePlannerRequest['dayOfWeek'], listSortOrder: Math.max(1, input.listSortOrder ?? 1) }
}

// ---- Server DTOs: names differ from the UI types ----
type ActivityDto = Omit<ActivityItemResponse, 'subtasks' | 'tags'> & {
  subtasks: { id: string; description: string; isDone: boolean }[]
  tags: { name: string }[]
}
type BoardDto = Omit<WeeklyPlannerBoardResponse, 'days' | 'backlogActivities'> & {
  days: (Omit<WeeklyPlannerBoardResponse['days'][number], 'activities'> & { activities: ActivityDto[] })[]
  backlogActivities: ActivityDto[]
}

const toActivity = (a: ActivityDto): ActivityItemResponse => ({
  ...a,
  subtasks: a.subtasks.map((s) => ({ id: s.id, title: s.description, done: s.isDone })),
  tags: a.tags.map((t) => t.name),
})

export const productivityApi = {
  board: async (weekMondayDate = currentWeekMonday()): Promise<WeeklyPlannerBoardResponse> => {
    const b = await api.get<BoardDto>(PRODUCTIVITY_PATHS.planner(weekMondayDate))
    return { ...b, days: b.days.map((d) => ({ ...d, activities: d.activities.map(toActivity) })), backlogActivities: b.backlogActivities.map(toActivity) }
  },
  backlog: async () => (await api.get<ActivityDto[]>(PRODUCTIVITY_PATHS.backlog)).map(toActivity),
  create: (input: CreateActivityInput) => api.post<unknown>(PRODUCTIVITY_PATHS.createActivity, input),
  remove: (activityId: string) => api.delete<void>(PRODUCTIVITY_PATHS.activity(activityId)),
  moveToBacklog: (activityId: string) => api.patch<void>(PRODUCTIVITY_PATHS.toBacklog(activityId)),
  complete: (req: CompleteActivityRequest) => api.post<unknown>(PRODUCTIVITY_PATHS.completeActivity, req),
  schedule: (input: ScheduleActivityInput) => api.post<unknown>(PRODUCTIVITY_PATHS.schedule, toSchedule(input)),
}
