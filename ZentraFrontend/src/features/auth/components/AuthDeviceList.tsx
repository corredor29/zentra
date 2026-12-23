import { useState } from 'react'
import { Button, Sheet, cn } from '@/shared/ui'
import type { AuthDevice, AuthDevicePlatform } from '../types'

const platformLabel: Record<AuthDevicePlatform, string> = { android: 'Android', 'web-mobile': 'Web móvil', 'web-desktop': 'Web escritorio' }

export function formatLastSeen(iso: string | null): string {
  if (!iso) return 'Sin actividad registrada'
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return '—'
  const min = Math.round((Date.now() - t) / 60_000)
  if (min < 2) return 'Activo ahora'
  if (min < 60) return `Hace ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `Hace ${h} h`
  const d = Math.round(h / 24)
  if (d < 7) return d === 1 ? 'Ayer' : `Hace ${d} días`
  return new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
}

export interface AuthDeviceListProps {
  devices: AuthDevice[]
  onRevoke: (id: string) => Promise<void> | void
  onRevokeOthers?: () => Promise<void> | void
  busyId?: string | null
  revokingOthers?: boolean
}

export function AuthDeviceList({ devices, onRevoke, onRevokeOthers, busyId, revokingOthers }: AuthDeviceListProps) {
  const [confirm, setConfirm] = useState<AuthDevice | 'others' | null>(null)
  const others = devices.filter((d) => !d.current).length
  const sorted = [...devices].sort((a, b) => Number(b.current) - Number(a.current))

  const run = async () => {
    const c = confirm
    setConfirm(null)
    if (c === 'others') await onRevokeOthers?.()
    else if (c) await onRevoke(c.id)
  }

  return (
    <>
      <ul className="s1 divide overflow-hidden">
        {sorted.map((d) => (
          <li key={d.id} className="flex min-h-[56px] items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-[15px] font-semibold text-ink">{d.name}</p>
                {d.current && <span className="rounded-full bg-ok-soft px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-ok">Este dispositivo</span>}
              </div>
              <p className="mt-0.5 text-[13px] text-muted">
                {platformLabel[d.platform]} · {formatLastSeen(d.lastSeenAt)}
                {d.ip && <span className="num"> · {d.ip}</span>}
              </p>
            </div>
            {!d.current && (
              <Button variant="ghost" size="sm" className="text-danger" loading={busyId === d.id}
                disabled={revokingOthers} onPress={() => setConfirm(d)}>Cerrar</Button>
            )}
          </li>
        ))}
      </ul>
      {onRevokeOthers && others > 0 && (
        <Button variant="danger" fullWidth className="mt-4" loading={revokingOthers} onPress={() => setConfirm('others')}>
          Cerrar otras sesiones ({others})
        </Button>
      )}
      <Sheet open={!!confirm} onClose={() => setConfirm(null)}
        title={confirm === 'others' ? '¿Cerrar las otras sesiones?' : '¿Cerrar esta sesión?'}>
        <div className={cn('px-2 pb-2')}>
          <p className="text-[14px] text-muted">
            {confirm === 'others'
              ? `Se cerrará la sesión en ${others} dispositivo${others === 1 ? '' : 's'}. Este dispositivo seguirá conectado.`
              : confirm ? `${confirm.name} (${platformLabel[confirm.platform]}) tendrá que iniciar sesión de nuevo.` : ''}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="secondary" onPress={() => setConfirm(null)}>Cancelar</Button>
            <Button variant="danger" onPress={() => void run()}>Cerrar sesión</Button>
          </div>
        </div>
      </Sheet>
    </>
  )
}
