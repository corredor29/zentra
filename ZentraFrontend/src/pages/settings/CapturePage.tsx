import { useCallback, useEffect, useState } from 'react'
import { BudgetHeader } from '@/features/budgets'
import { relativeTime } from '@/features/transactions'
import { bankCapture, type BankCaptureStatus } from '@/shared/lib/bankCapture'
import { LuCheck, SkeletonBlock, cn } from '@/shared/ui'

const when = (ms: number) => (ms ? relativeTime(new Date(ms).toISOString()) : 'Todavía ninguno')

function Step({ done, title, body, action, onAction }: { done: boolean; title: string; body: string; action: string; onAction: () => void }) {
  return (
    <li className="s1 p-4">
      <div className="flex items-start gap-3">
        <span aria-hidden className={cn('mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border', done ? 'border-transparent bg-mintsoft text-mint' : 'border-line text-muted')}>
          {done && <LuCheck className="size-3.5" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium text-text">{title}{done && <span className="sr-only"> · listo</span>}</p>
          <p className="mt-1 text-[13px] leading-[18px] text-muted">{body}</p>
          <button type="button" onClick={onAction} className={cn('press mt-3 min-h-11 px-4 text-[14px]', done ? 'cta2' : 'cta')}>{action}</button>
        </div>
      </div>
    </li>
  )
}

/** Android only: the route is not reachable from the web settings. */
export default function CapturePage() {
  const [status, setStatus] = useState<BankCaptureStatus>()
  const [error, setError] = useState<string>()

  const load = useCallback(() => { void bankCapture.getStatus().then(setStatus).catch(() => setError('No pudimos leer el estado de la captura.')) }, [])
  useEffect(() => {
    load()
    // The permissions change outside the app: refresh when the user comes back from the settings.
    const onVisible = () => { if (document.visibilityState === 'visible') load() }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [load])

  const open = (action: () => Promise<void>) => () => { setError(undefined); void action().catch((e: unknown) => setError(e instanceof Error ? e.message : 'No pudimos abrir los ajustes.')) }

  return (
    <section className="pb-40">
      <BudgetHeader kick="Automatización" title="Captura de pagos" backTo="/settings" />
      <p className="text-[14px] leading-[20px] text-muted">Zentra lee los avisos de tus bancos y registra cada pago, también con la app cerrada. Los avisos de otras apps se descartan en el teléfono.</p>
      {error && <p role="alert" className="mt-4 text-[13px] text-danger">{error}</p>}
      {!status ? <div className="mt-6"><SkeletonBlock h={240} /></div> : (
        <>
          {(status.needsLogin || !status.configured) && (
            <p role="alert" className="mt-4 rounded-[16px] bg-[var(--warn-soft)] px-4 py-3 text-[13px] text-warn">
              La captura está detenida: cierra sesión y vuelve a entrar para reactivarla.{status.pending > 0 && ' Los pagos en espera se conservan.'}
            </p>
          )}
          <ul className="mt-6 space-y-3">
            <Step done={status.hasPermission} title="Leer notificaciones" action={status.hasPermission ? 'Revisar permiso' : 'Dar permiso'} onAction={open(bankCapture.openPermissionSettings)}
              body="Activa Zentra en la lista. Si el interruptor sale gris, abre la ficha de la app, toca ⋮ y elige «Permitir ajustes restringidos»." />
            <Step done={status.unrestrictedBattery} title="Seguir activa en segundo plano" action="Abrir ficha de la app" onAction={open(bankCapture.openAppSettings)}
              body="En Batería elige «Sin restricciones». En Xiaomi y POCO activa también «Inicio automático»; sin eso el teléfono puede detener la captura." />
          </ul>
          <dl className="s1 divide mt-6 overflow-hidden">
            {[['Último pago detectado', when(status.lastCapturedAt)], ['Último envío', when(status.lastSentAt)], ['Esperando conexión', String(status.pending)]].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-3 px-4 py-3"><dt className="text-[14px] text-muted">{label}</dt><dd className="num text-[14px] text-text">{value}</dd></div>
            ))}
          </dl>
        </>
      )}
    </section>
  )
}
