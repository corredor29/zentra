import type { PurchaseSimulationResult } from '../types'

const pct = (r: number) => `${Math.round(r * 100)}%`

/** Renders only when API flags ExceedsHealthyDebtRatio (>0.30 per BACKEND.md). */
export function IncomeRatioAlert({ result }: { result: Pick<PurchaseSimulationResult, 'exceedsHealthyDebtRatio' | 'debtToIncomeRatio' | 'healthyDebtRatio'> }) {
  if (!result.exceedsHealthyDebtRatio) return null
  const limit = result.healthyDebtRatio ?? 0.3
  return (
    <section role="alert" className="mt-3 flex gap-3 rounded-card border border-[color:rgba(248,113,113,.3)] bg-dangersoft p-4 in" style={{ ['--i' as string]: 2 }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0 text-danger" aria-hidden>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" />
      </svg>
      <div>
        <p className="text-[14px] font-medium text-danger">
          {result.debtToIncomeRatio != null ? `Deuda / ingreso ${pct(result.debtToIncomeRatio)} · supera ${pct(limit)}` : `Tu deuda / ingreso supera ${pct(limit)}`}
        </p>
        <p className="mt-1 text-[12px] text-muted">Con esta cuota tu ratio sale del rango sano.</p>
      </div>
    </section>
  )
}
