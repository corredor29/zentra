import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from './cn'
import { LuArrowLeftRight, LuCalendarDays, LuHome, LuWallet } from './icons'

export interface BottomNavItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
}

export interface SecondaryNavItem {
  to: string
  label: string
  hint?: string
}

const ic = 'size-[20px]'
export const primaryNavItems: BottomNavItem[] = [
  { to: '/', label: 'Inicio', icon: <LuHome className={ic} />, end: true },
  { to: '/budget', label: 'Presupuesto', icon: <LuWallet className={ic} /> },
  { to: '/transactions', label: 'Movimientos', icon: <LuArrowLeftRight className={ic} /> },
  { to: '/week', label: 'Semana', icon: <LuCalendarDays className={ic} /> },
]

/** Hints are static copy from mocks/shell-nav.html (no invented counts). */
export const secondaryNavItems: SecondaryNavItem[] = [
  { to: '/debts', label: 'Deudas y metas', hint: 'Deudas · metas' },
  { to: '/simulator', label: 'Simulador', hint: '¿Y si pago extra?' },
  { to: '/catalogs', label: 'Catálogos', hint: 'Categorías · cuentas' },
  { to: '/auth/devices', label: 'Dispositivos y sesiones', hint: 'Equipos ligados' },
  { to: '/settings', label: 'Ajustes', hint: 'COP · ES' },
]

export interface BottomNavProps {
  items?: BottomNavItem[]
  className?: string
}

const tabClass = (active: boolean) => cn(
  'press tap flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium',
  active ? 'tab-on' : 'text-muted',
)

/** v2.2 `.navglass` instrument nav — 4 primary tabs. Secondary routes live in the Home header (avatar → /settings). */
export function BottomNav({ items = primaryNavItems, className }: BottomNavProps) {
  return (
    <nav
      aria-label="Principal"
      className={cn('navglass fixed inset-x-0 bottom-0 z-20 shadow-[0_-20px_40px_-20px_rgba(0,0,0,.8)] backdrop-blur-[20px]', className)}
      style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))', paddingLeft: 'calc(8px + env(safe-area-inset-left))', paddingRight: 'calc(8px + env(safe-area-inset-right))', paddingTop: 4 }}
    >
      <div className="mx-auto flex max-w-[480px]">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => tabClass(isActive)}>
            {({ isActive }) => (
              <>
                <span aria-hidden className={cn('tab-pill relative grid h-7 w-12 place-items-center rounded-full', isActive && 'text-mint')}>{item.icon}</span>
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
