import { App } from '@capacitor/app'
import { LocalNotifications } from '@capacitor/local-notifications'
import { router } from '@/app/router/routes'
import { isNative } from '@/shared/lib/platform'

const LINK = 'zentra://'

/** Android back button: close the open sheet, then go back, then home, then leave the app in the background. */
export function setupNativeShell() {
  if (!isNative) return
  void App.addListener('backButton', () => {
    if (document.querySelector('[data-locked]')) void App.minimizeApp()
    else if (document.querySelector('[role=dialog]')) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    else if (window.location.pathname === '/') void App.minimizeApp()
    // `idx` is React Router's position: 0 means there is no earlier screen of ours to return to.
    else if ((window.history.state as { idx?: number } | null)?.idx) void router.navigate(-1)
    else void router.navigate('/', { replace: true })
  })
  // The widget's + button, with Zentra closed or already open
  const follow = (url?: string) => { if (url?.startsWith(LINK)) void router.navigate(`/${url.slice(LINK.length)}`) }
  void App.getLaunchUrl().then((launch) => follow(launch?.url))
  void App.addListener('appUrlOpen', ({ url }) => follow(url))
  void LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
    const path = (notification.extra as { path?: string } | undefined)?.path
    if (path) void router.navigate(path)
  })
}
