import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { cn } from './cn'
import { LuArrowLeftRight, LuCalendarDays, LuHome, LuPlus, LuWallet } from './icons'

interface NavItem { to: string; label: string; icon: ReactNode; end?: boolean; also?: string }

const ic = 'size-[22px]'
const left: NavItem[] = [
  { to: '/', label: 'Inicio', icon: <LuHome className={ic} />, end: true },
  { to: '/budget', label: 'Presupuesto', icon: <LuWallet className={ic} /> },
]
const right: NavItem[] = [
  { to: '/transactions', label: 'Movimientos', also: '/receipts', icon: <LuArrowLeftRight className={ic} /> },
  { to: '/week', label: 'Semana', icon: <LuCalendarDays className={ic} /> },
]

const Tab = ({ item }: { item: NavItem }) => {
  const { pathname } = useLocation()
  return (
  <NavLink to={item.to} end={item.end} className={({ isActive }) => cn('nav-tab press flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1', (isActive || (!!item.also && pathname.startsWith(item.also))) && 'is-on')}>
    {item.icon}{item.label}
  </NavLink>
)
}

/** The add button sits in the bar, so it never covers an amount. */
export function BottomNav() {
  return (
    <nav
      aria-label="Principal" className="nav fixed inset-x-0 bottom-0 z-20"
      style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))', paddingLeft: 'calc(4px + env(safe-area-inset-left))', paddingRight: 'calc(4px + env(safe-area-inset-right))', paddingTop: 6 }}
    >
      <div className="mx-auto flex max-w-[560px] items-center">
        {left.map((item) => <Tab key={item.to} item={item} />)}
        <Link to="/transactions/new" aria-label="Registrar gasto" className="cta press mx-1 grid size-[52px] shrink-0 place-items-center"><LuPlus className="size-6" /></Link>
        {right.map((item) => <Tab key={item.to} item={item} />)}
      </div>
    </nav>
  )
}
