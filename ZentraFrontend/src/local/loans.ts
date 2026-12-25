import { today } from './budget'
import { RuleError, found, isDay, newId, requireAmount, requireText, round2, sum } from './core'
import type { Loan, Tx } from './db'

type Body = Record<string, unknown>
const get = (tx: Tx, id: string) => found(tx.get('loans', id), 'El préstamo no existe.')
export const owedOf = (l: Loan) => round2(l.amount - sum(l.payments, (p) => p.amount))

const view = (tx: Tx, l: Loan) => {
  const owed = owedOf(l)
  return { ...l, payments: [...l.payments].sort((a, b) => b.on.localeCompare(a.on)), paid: round2(l.amount - owed), owed, isOverdue: owed > 0 && !!l.dueDate && l.dueDate < today(tx) }
}
export function listLoans(tx: Tx) {
  const items = tx.list('loans').map((l) => view(tx, l)).sort((a, b) => Number(a.owed === 0) - Number(b.owed === 0) || b.lentOn.localeCompare(a.lentOn) || b.createdAt.localeCompare(a.createdAt))
  return { items, totalOwed: sum(items, (i) => i.owed), openCount: items.filter((i) => i.owed > 0).length }
}
export const getLoan = (tx: Tx, id: string) => view(tx, get(tx, id))

function pastDay(tx: Tx, value: unknown, label: string) {
  if (!isDay(value)) throw new RuleError(`${label} no es válida.`)
  if (value > today(tx)) throw new RuleError(`${label} no puede ser futura.`)
  return value
}
export function saveLoan(tx: Tx, body: Body, id?: string) {
  const old = id ? get(tx, id) : undefined
  const amount = requireAmount(body.amount, 'El monto')
  if (old && amount < sum(old.payments, (p) => p.amount)) throw new RuleError('El monto no puede ser menor que lo que ya te pagaron.')
  const lentOn = pastDay(tx, body.lentOn, 'La fecha del préstamo')
  if (body.dueDate && (!isDay(body.dueDate) || body.dueDate < lentOn)) throw new RuleError('La fecha de pago no puede ser anterior al préstamo.')
  return view(tx, tx.put('loans', {
    id: old?.id ?? newId(), createdAt: old?.createdAt ?? tx.now.toISOString(), payments: old?.payments ?? [], person: requireText(body.person, 'La persona', 80), amount,
    reason: String(body.reason ?? '').trim() ? requireText(body.reason, 'El motivo', 150) : null, lentOn, dueDate: body.dueDate ? String(body.dueDate) : null,
  }))
}
export function addLoanPayment(tx: Tx, id: string, body: Body) {
  const loan = get(tx, id), amount = requireAmount(body.amount, 'El monto')
  if (amount > owedOf(loan)) throw new RuleError('El pago es mayor que lo que te deben.')
  return view(tx, tx.put('loans', { ...loan, payments: [...loan.payments, { id: newId(), amount, on: pastDay(tx, body.on ?? today(tx), 'La fecha del pago') }] }))
}
export function removeLoanPayment(tx: Tx, id: string, paymentId: string) {
  const loan = get(tx, id)
  return view(tx, tx.put('loans', { ...loan, payments: loan.payments.filter((p) => p.id !== paymentId) }))
}
export const removeLoan = (tx: Tx, id: string) => tx.remove('loans', get(tx, id).id)
