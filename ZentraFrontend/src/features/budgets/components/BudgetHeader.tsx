import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { LuArrowLeft } from '@/shared/ui'

export interface BudgetHeaderProps { kick?: string; title: string; action?: ReactNode; backTo?: string }

/** v2.2 screen header (mock budget.html): kick + 28px title + round s2 action. */
export function BudgetHeader({ kick, title, action, backTo }: BudgetHeaderProps) {
  const navigate = useNavigate()
  const back = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else if (backTo) navigate(backTo, { replace: true })
  }
  return (
    <header className="relative z-10 flex items-end justify-between gap-3 pb-4 pt-3 in">
      <div className="flex min-w-0 items-end gap-2">
        {backTo && (
          <button type="button" onClick={back} aria-label="Atrás" className="press tap -ml-2 grid size-11 place-items-center rounded-full text-text">
            <LuArrowLeft className="size-5" />
          </button>
        )}
        <div className="min-w-0">
          {kick && <p className="kick">{kick}</p>}
          <h1 className="mt-1 truncate text-[28px] font-semibold leading-[34px] tracking-[-0.03em] text-text">{title}</h1>
        </div>
      </div>
      {action}
    </header>
  )
}
