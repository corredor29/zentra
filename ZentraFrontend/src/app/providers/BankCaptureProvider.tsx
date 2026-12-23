import { useEffect, type ReactNode } from 'react'
import { useAuth } from '@/app/providers/AuthProvider'
import { catalogsApi } from '@/features/catalogs'
import { readSession } from '@/shared/api/tokenStore'
import { bankCapture } from '@/shared/lib/bankCapture'
import { apiBaseUrl } from '@/shared/lib/config'
import { isNative } from '@/shared/lib/platform'

/** Hands the native listener what it needs to work while the app is closed. Runs on login and on every start. */
export function BankCaptureProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    const session = readSession()
    if (!isNative || !isAuthenticated || !session?.webhookSecretKey) return
    const { userId, webhookSecretKey, deviceIdentifier } = session

    void catalogsApi.listInstitutions().then((institutions) => bankCapture.configure({
      userId, apiBaseUrl, deviceIdentifier, webhookSecretKey,
      bankPackages: institutions.map((i) => i.androidPackageName).filter((p): p is string => !!p),
    })).catch(() => undefined) // offline: the previous configuration keeps working
  }, [isAuthenticated])

  return <>{children}</>
}
