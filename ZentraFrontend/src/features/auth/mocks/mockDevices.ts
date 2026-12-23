import type { AuthDevice } from '../types'

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString()

export const MOCK_CURRENT_DEVICE_ID = 'dev-web-current'

export const initialMockDevices = (): AuthDevice[] => [
  { id: MOCK_CURRENT_DEVICE_ID, name: 'Navegador de escritorio', platform: 'web-desktop', lastSeenAt: ago(1), ip: '181.49.12.30', current: true },
  { id: 'dev-android-1', name: 'Samsung Galaxy A54', platform: 'android', lastSeenAt: ago(95), ip: '191.95.4.18', current: false },
  { id: 'dev-web-mobile', name: 'Navegador móvil', platform: 'web-mobile', lastSeenAt: ago(60 * 26), current: false },
  { id: 'dev-web-old', name: 'Navegador de escritorio', platform: 'web-desktop', lastSeenAt: ago(60 * 24 * 23), ip: '186.30.77.2', current: false },
]
