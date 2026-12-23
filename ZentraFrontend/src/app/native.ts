import { App } from '@capacitor/app'
import { router } from '@/app/router/routes'
import { isNative } from '@/shared/lib/platform'

/** Android back button: close the open sheet, then go back, then home, then leave the app in the background. */
export function setupNativeShell() {
  if (!isNative) return
  void App.addListener('backButton', () => {
    if (document.querySelector('[role=dialog]')) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    else if (window.location.pathname === '/' || window.location.pathname === '/login') void App.minimizeApp()
    // `idx` is React Router's position: 0 means there is no earlier screen of ours to return to.
    else if ((window.history.state as { idx?: number } | null)?.idx) void router.navigate(-1)
    else void router.navigate('/', { replace: true })
  })
}
