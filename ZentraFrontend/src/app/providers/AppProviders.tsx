import type { ReactNode } from 'react'
import { SignalBannerProvider } from '@/shared/ui'
import { LocalEventsProvider } from './LocalEventsProvider'
import { ThemeProvider } from './ThemeProvider'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <SignalBannerProvider>
        <LocalEventsProvider>{children}</LocalEventsProvider>
      </SignalBannerProvider>
    </ThemeProvider>
  )
}

export { useTheme } from './ThemeProvider'
