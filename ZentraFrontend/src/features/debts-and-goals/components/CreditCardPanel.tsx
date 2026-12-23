import type { CSSProperties } from 'react'
import { formatCop } from '@/shared/ui'
import { resolveStatus, shortDate, statusPill } from '../lib'
import type { CreditCardProfile, DebtSummary } from '../types'

export interface CreditCardPanelProps { debt: DebtSummary; profile?: CreditCardProfile | null; onClick?: () => void; style?: CSSProperties }

export function CreditCardPanel({ debt, profile, onClick, style }: CreditCardPanelProps) {
  // CreditCardProfileResponse has only limit + cutoff/due days. "Usado" = debt.remainingBalance (no usedAmount in API).
  const used = debt.remainingBalance
  const limit = profile?.creditLimit ?? 0
  const cutoff = profile?.billingCutoffDay
  const payDay = profile?.paymentDueDay
  const pill = statusPill(resolveStatus(debt.nextDueDate, debt.isSettled), debt.nextDueDate)
  const ratio = limit ? Math.min(1, used / limit) : 0
  const Tag = onClick ? 'button' : 'section'
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick} className="press block w-full s2 edge overflow-hidden p-5 text-left in" style={style}>
      <div className="flex items-center justify-between"><span className="mono text-[11px] text-muted">CREDIT_CARD</span><span className={`pill ${pill.cls}`}><i />{pill.label}</span></div>
      <p className="mt-3 text-[17px] font-medium">{debt.creditorName}</p>
      <div className="mt-4 flex justify-between text-[12px] text-muted">
        <span>Usado <span className="num text-text">{formatCop(used)}</span></span><span>Cupo <span className="num text-text">{formatCop(limit)}</span></span>
      </div>
      <div className="track mt-2"><b style={{ transform: `scaleX(${ratio})`, background: 'var(--text)' }} /></div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="s1 px-3 py-3"><p className="kick">Próxima cuota</p><p className="num mt-1 text-[16px]">{debt.nextInstallmentAmount != null ? formatCop(debt.nextInstallmentAmount) : '—'}</p><p className="text-[11px] text-muted">impacto del mes: API pendiente</p></div>
        <div className="s1 px-3 py-3"><p className="kick">Sale de tu cuenta</p><p className="num mt-1 text-[16px]">{shortDate(debt.nextDueDate) || '—'}</p><p className="text-[11px] text-muted">corte día {cutoff ?? '—'} · pago día {payDay ?? '—'}</p></div>
      </div>
    </Tag>
  )
}
