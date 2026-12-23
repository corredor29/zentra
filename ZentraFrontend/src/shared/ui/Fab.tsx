import { useNavigate } from 'react-router-dom'
import { cn } from './cn'
import { LuPlus } from './icons'

export interface FabProps {
  label?: string
  /** v2.2: label visible only on Home; icon-only elsewhere. */
  extended?: boolean
  onPress?: () => void
  to?: string
  className?: string
}

/** v2.2 `.fab2` — asymmetric radius 18/18/6/18 (mocks/home-dashboard.html, shell-nav.html). */
export function Fab({ label = 'Registrar gasto', extended = false, onPress, to = '/transactions/new', className }: FabProps) {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onPress ?? (() => navigate(to))}
      className={cn(
        'fab2 press fixed z-30 h-14 rounded-[18px_18px_6px_18px]',
        extended ? 'flex items-center gap-2 pl-3 pr-5 text-[15px] font-semibold' : 'grid size-14 place-items-center',
        className,
      )}
      style={{ right: 'calc(20px + env(safe-area-inset-right))', bottom: 'calc(84px + max(20px, env(safe-area-inset-bottom)))' }}
    >
      {extended ? (
        <><span className="grid size-8 place-items-center rounded-[10px] bg-[rgba(6,40,26,.14)]"><LuPlus className="size-5" /></span>{label}</>
      ) : <LuPlus className="size-6" />}
    </button>
  )
}
