import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { LuArrowLeft } from '@/shared/ui'

export interface BudgetHeaderProps { kick?: string; title: string; action?: ReactNode; backTo?: string }

/** Screen header: optional back button, title, supporting line and one action. */
export function BudgetHeader({ kick, title, action, backTo }: BudgetHeaderProps) {
  const navigate = useNavigate()
  const back = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else if (backTo) navigate(backTo, { replace: true })
  }
  return (
    <header className="flex items-center gap-3 pb-4 pt-1">
      {backTo && (
        <button type="button" onClick={back} aria-label="Atrás" className="iconbtn press"><LuArrowLeft className="size-5" /></button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="line-clamp-2 text-[26px] font-bold leading-[30px] tracking-[-.025em] text-text">{title}</h1>
        {kick && <p className="kick">{kick}</p>}
      </div>
      {action}
    </header>
  )
}
