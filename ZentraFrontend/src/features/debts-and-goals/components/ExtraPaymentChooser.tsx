import { useState } from 'react'
import { formatCop } from '@/shared/ui'
import type { ExtraPaymentMode } from '../types'

export interface ExtraPaymentChooserProps { debtId: string; defaultAmount?: number; currentCount?: number; editable?: boolean; onConfirmed?: () => void }

/**
 * API PENDIENTE: R2D2 has no extra-payment preview/confirm endpoint (REDUCE_COUNT/REDUCE_AMOUNT not implemented).
 * No network calls and no invented math here. Real payments today = PATCH installments/{id}/pay (debtsApi.payInstallment)
 * + settlements recorded through transactions.
 */
export function ExtraPaymentChooser({ defaultAmount = 500_000, editable }: ExtraPaymentChooserProps) {
  const [amount, setAmount] = useState(defaultAmount)
  const [mode, setMode] = useState<ExtraPaymentMode>('REDUCE_COUNT')
  const opt = (m: ExtraPaymentMode, label: string) => (
    <button type="button" onClick={() => setMode(m)} aria-pressed={mode === m} className={`rounded-full py-2 ${mode === m ? 'bg-text font-medium text-bg' : 'text-muted'}`}>{label}</button>
  )
  return (
    <section className="s1 p-4">
      <p className="text-[15px] font-medium">Abono extra · <span className="num">{formatCop(amount)}</span></p>
      {editable && (
        <input type="number" inputMode="numeric" min={0} step={50_000} value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)}
          aria-label="Monto del abono" className="num mt-3 w-full rounded-xl s2 px-3 py-2 text-[15px] outline-none" />
      )}
      <div className="mt-3 grid grid-cols-2 gap-2 rounded-full bg-s2 p-1 text-[13px]">{opt('REDUCE_COUNT', 'Menos cuotas')}{opt('REDUCE_AMOUNT', 'Cuota menor')}</div>
      <p className="mt-3 text-[13px] text-muted">Simulación de abono extra: API pendiente.</p>
      {editable && (
        <button type="button" disabled className="cta press mt-4 h-12 w-full text-[15px] disabled:opacity-50">Confirmar abono · API pendiente</button>
      )}
    </section>
  )
}
