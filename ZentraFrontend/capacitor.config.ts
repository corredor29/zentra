import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.corredor29.zentra',
  appName: 'Zentra',
  webDir: 'dist',
  backgroundColor: '#1B1F4B',
  plugins: { LocalNotifications: { smallIcon: 'ic_stat_zentra', iconColor: '#4C5BFF' } },
}

export default config
