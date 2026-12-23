import type { DebtStatus, DebtSummary, DebtSummaryResponse, DebtTypeCode } from './types'

export const DEBT_TYPE_LABEL: Record<DebtTypeCode, string> = { CREDIT_CARD: 'Tarjeta de crédito', FREE_INVESTMENT: 'Libre inversión', PERSONAL_LOAN: 'Préstamo personal' }

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
export const shortDate = (iso?: string) => { if (!iso) return ''; const [, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]}` }
export const monthYear = (iso?: string) => { if (!iso) return ''; const [y, m] = iso.split('-').map(Number); return `${MONTHS[m - 1]} ${y}` }
const todayIso = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date())
export const daysUntil = (iso: string) => Math.round((Date.parse(`${iso}T00:00:00`) - Date.parse(`${todayIso()}T00:00:00`)) / 86_400_000)

/** API does not send nextDue/nextAmount: next due = first installment with isPaid:false ordered by installmentNumber. */
export function withNextDue(d: DebtSummaryResponse): DebtSummary {
  const next = [...d.installments].sort((a, c) => a.installmentNumber - c.installmentNumber).find((i) => !i.isPaid)
  return { ...d, nextDueDate: next?.dueDate, nextInstallmentAmount: next?.totalInstallmentAmount }
}

/** DESIGN rule (client-only, API has no status): paid → PAID, overdue → RED, due ≤3 days → YELLOW, else ok. */
export function resolveStatus(dueDate?: string, isPaid?: boolean): DebtStatus {
  if (isPaid) return 'PAID'
  if (!dueDate) return 'DUE'
  const d = daysUntil(dueDate)
  return d < 0 ? 'OVERDUE' : d <= 3 ? 'SOON' : 'DUE'
}
export function statusPill(st: DebtStatus, dueDate?: string): { cls: string; label: string } {
  if (st === 'OVERDUE') return { cls: 'p-danger', label: 'Vencida' }
  if (st === 'PAID') return { cls: 'p-ok', label: 'Pagada' }
  if (st === 'SOON') { const d = dueDate ? Math.max(0, daysUntil(dueDate)) : 0; return { cls: 'p-warn', label: d === 0 ? 'Paga hoy' : `Paga en ${d} día${d === 1 ? '' : 's'}` } }
  return { cls: 'p-ok', label: 'Al día' }
}
