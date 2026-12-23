import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { SignalBannerHost } from './SignalBannerHost'

export interface AppShellProps {
  topbar?: ReactNode
  children?: ReactNode
}

export function AppShell({ topbar, children }: AppShellProps) {
  return (
    <>
      {/* clip: anything wider than the screen makes Android zoom the page out and push the fixed nav off it. */}
      <div className="min-h-dvh overflow-x-clip bg-[var(--bg)] text-text" style={{ paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)' }}>
        <div aria-hidden className="sticky top-0 z-20 bg-bg" style={{ height: 'env(safe-area-inset-top)' }} />
        {topbar && <header className="sticky z-20 border-b border-line bg-bg/95 px-4" style={{ top: 'env(safe-area-inset-top)' }}>{topbar}</header>}
        <main
          className="mx-auto w-full max-w-[560px] px-4 pt-3 md:max-w-[760px]"
          style={{ paddingBottom: 'calc(70px + max(8px, env(safe-area-inset-bottom)) + 28px)' }}
        >
          {children ?? <Outlet />}
        </main>
        <SignalBannerHost max={2} />
        <BottomNav />
      </div>
    </>
  )
}
