import type { ReactNode } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { Fab } from './Fab'
import { SignalBannerHost } from './SignalBannerHost'

export interface AppShellProps {
  topbar?: ReactNode
  children?: ReactNode
  showFab?: boolean
}

export function AppShell({ topbar, children, showFab = true }: AppShellProps) {
  const { pathname } = useLocation()
  return (
    <>
      {/* clip: anything wider than the screen makes Android zoom the page out and push the fixed nav and FAB off it. */}
      <div className="min-h-dvh overflow-x-clip bg-[var(--bg)] text-text" style={{ paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)' }}>
        <div aria-hidden className="sticky top-0 z-20 bg-bg" style={{ height: 'env(safe-area-inset-top)' }} />
        {topbar && <header className="sticky z-20 border-b border-line bg-bg/95 px-4" style={{ top: 'env(safe-area-inset-top)' }}>{topbar}</header>}
        <main
          className="mx-auto w-full max-w-[480px] px-4 pt-4"
          style={{ paddingBottom: 'calc(84px + max(20px, env(safe-area-inset-bottom)) + 88px)' }}
        >
          {children ?? <Outlet />}
        </main>
        <SignalBannerHost max={2} />
        {/* Icon-only FAB on every screen; aria-label stays on Fab ("Registrar gasto"). */}
        {showFab && pathname !== '/transactions/new' && <Fab extended={false} />}
        <BottomNav />
      </div>
    </>
  )
}
