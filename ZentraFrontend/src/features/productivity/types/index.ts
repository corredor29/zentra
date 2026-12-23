/** Mirrors ActivityItemResponse (subset used by UI). */
export interface ActivityItemResponse {
  id: string
  title: string
  detailedNotes?: string
  estimatedDurationMinutes: number
  cognitiveLoadLevel?: number
  isCompleted: boolean
  weekMondayDate?: string | null
  dayOfWeek?: number | null
  listSortOrder?: number | null
  specificStartTime?: string | null
  reservedAmount?: number | null
  budgetCategoryId?: string | null
  budgetCategoryName?: string | null
  linkedDebtInstallmentId?: string | null
  /** UI helper from API join: e.g. "9/36". */
  linkedInstallmentLabel?: string | null
  isFinanciallyExecuted: boolean
  subtasks: { id: string; title: string; done: boolean }[]
  tags: string[]
}

/** Mirrors DayColumnPlannerResponse — trust isOverloaded / maxAllowedMinutes. */
export interface DayColumnPlannerResponse {
  dayOfWeek: number
  dayName: string
  date: string
  totalPlannedMinutes: number
  maxAllowedMinutes: number
  isOverloaded: boolean
  totalCommittedMoneyThatDay: number
  activities: ActivityItemResponse[]
}

/** Mirrors WeeklyPlannerBoardResponse. */
export interface WeeklyPlannerBoardResponse {
  weekMondayDate: string
  totalMoneyCommittedInWeek: number
  days: DayColumnPlannerResponse[]
  backlogActivities: ActivityItemResponse[]
}

/** Mirrors CreateActivityRequest (subset used by UI). */
export interface CreateActivityInput {
  title: string
  estimatedDurationMinutes: number
  /** Omit both for the backlog. */
  weekMondayDate?: string
  dayOfWeek?: number
  /** Omit both when the activity costs nothing. */
  reservedAmount?: number
  budgetCategoryId?: string
}

/** Mirrors CompleteActivityRequest. */
export interface CompleteActivityRequest {
  activityId: string
  financialAccountIdForPayment?: string
  actualPaidAmount?: number
}
