/** Shared pieces of the local engine: errors, money, dates and the fixed catalogs. */
export class RuleError extends Error {
  readonly status: number
  readonly code?: string
  readonly details?: Record<string, unknown>

  constructor(message: string, status = 400, code?: string, details?: Record<string, unknown>) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

export const newId = () => crypto.randomUUID()
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100
export const sum = <T>(rows: T[], of: (row: T) => number) => round2(rows.reduce((total, row) => total + of(row), 0))

export function requireText(value: unknown, label: string, max: number): string {
  const text = String(value ?? '').trim()
  if (!text) throw new RuleError(`${label} no puede estar vacío.`)
  if (text.length > max) throw new RuleError(`${label} admite máximo ${max} caracteres.`)
  return text
}
export function requireAmount(value: unknown, label: string, min = 0.01): number {
  const n = Number(value)
  if (!Number.isFinite(n) || n < min) throw new RuleError(`${label} no es válido.`)
  return round2(n)
}
export function requireInt(value: unknown, label: string, min: number, max: number): number {
  const n = Number(value)
  if (!Number.isInteger(n) || n < min || n > max) throw new RuleError(`${label} debe estar entre ${min} y ${max}.`)
  return n
}
export function found<T>(row: T | undefined, message: string): T {
  if (!row) throw new RuleError(message, 404)
  return row
}

// ---- Dates: a day is "YYYY-MM-DD" in Colombia, whatever the phone's zone ----
const DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' })
export const dayOf = (at: Date | string) => DAY.format(typeof at === 'string' ? new Date(at) : at)
export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()
export const isDay = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
export const monthKey = (year: number, month: number) => `${year}-${String(month).padStart(2, '0')}`
export function addDays(day: string, days: number): string {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
/** Same day of a later month, or its last day when it is shorter. */
export function addMonths(day: string, months: number): string {
  const [y, m, d] = day.split('-').map(Number)
  const total = y * 12 + (m - 1) + months
  const year = Math.floor(total / 12), month = (total % 12) + 1
  return `${monthKey(year, month)}-${String(Math.min(d, daysInMonth(year, month))).padStart(2, '0')}`
}
export const mondayOf = (day: string) => addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7))

// ---- Catalogs ----
export const ACCOUNT_TYPES = [
  { id: 'SAVINGS_ACCOUNT', code: 'SAVINGS_ACCOUNT', name: 'Cuenta de ahorros' },
  { id: 'DIGITAL_WALLET', code: 'DIGITAL_WALLET', name: 'Billetera digital' },
  { id: 'CASH', code: 'CASH', name: 'Efectivo' },
  { id: 'CREDIT_CARD', code: 'CREDIT_CARD', name: 'Tarjeta de crédito' },
]
export const INSTITUTIONS = [
  { id: 'nequi', name: 'Nequi', androidPackageName: 'com.nequi.MobileApp' },
  { id: 'bancolombia', name: 'Bancolombia', androidPackageName: 'com.todo1.mobile' },
  { id: 'nu', name: 'Nu Colombia', androidPackageName: 'com.nu.production' },
  { id: 'daviplata', name: 'DaviPlata', androidPackageName: 'com.davivienda.daviplataapp' },
  { id: 'lulo', name: 'Lulo Bank', androidPackageName: 'com.lulobank.app' },
  { id: 'cash', name: 'Efectivo', androidPackageName: null },
]
export const CATEGORY_GROUPS = [
  { id: 'needs', name: 'Necesidades Fijas', suggestedIncomePercentage: 50, isCuttableInSimulator: false },
  { id: 'wants', name: 'Gustos y Estilo de Vida', suggestedIncomePercentage: 30, isCuttableInSimulator: true },
  { id: 'savings', name: 'Ahorro y Abono a Deudas', suggestedIncomePercentage: 20, isCuttableInSimulator: false },
]
export const DEBT_TYPES = [
  { id: 'CREDIT_CARD', code: 'CREDIT_CARD', name: 'Tarjeta de crédito', requiresAmortizationSchedule: true },
  { id: 'FREE_INVESTMENT', code: 'FREE_INVESTMENT', name: 'Crédito de libre inversión', requiresAmortizationSchedule: true },
  { id: 'PERSONAL_LOAN', code: 'PERSONAL_LOAN', name: 'Préstamo personal', requiresAmortizationSchedule: false },
]
export const DEFAULT_CATEGORIES: [group: string, name: string, color: string, icon: string][] = [
  ['needs', 'Alimentación', '#22C55E', 'cart'], ['needs', 'Transporte', '#3B82F6', 'bus'], ['needs', 'Vivienda', '#8B5CF6', 'home'],
  ['needs', 'Servicios', '#F59E0B', 'bulb'], ['needs', 'Salud', '#EF4444', 'health'], ['needs', 'Educación', '#06B6D4', 'book'],
  ['wants', 'Entretenimiento', '#EC4899', 'fun'], ['wants', 'Ropa', '#A855F7', 'shirt'], ['wants', 'Otros', '#64748B', 'tag'], ['savings', 'Ahorro', '#10B981', 'piggy'],
]
