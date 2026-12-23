import { BudgetHeader } from '@/features/budgets'
import { AuthDeviceList, useAuthDevices } from '@/features/auth'
import { EmptyState, ErrorState, SkeletonBlock } from '@/shared/ui'

export default function DevicesPage() {
  const { state, devices, reload, revoke, revokeOthers, busyId, revokingOthers, actionError } = useAuthDevices()
  return (
    <section className="pb-40">
      <BudgetHeader kick="Seguridad" title="Dispositivos y sesiones" backTo="/settings" />
      <p className="mb-4 text-[14px] text-muted">Estos son los dispositivos con sesión abierta en tu cuenta. Cierra los que no reconozcas.</p>
      {state === 'loading' && <div className="space-y-2"><SkeletonBlock h={56} /><SkeletonBlock h={56} /><SkeletonBlock h={56} /></div>}
      {state === 'error' && <ErrorState message="No pudimos cargar tus dispositivos." onRetry={() => void reload()} />}
      {state === 'ready' && !devices.length && <EmptyState title="Sin dispositivos" description="No encontramos sesiones activas." />}
      {state === 'ready' && devices.length > 0 && (
        <>
          {actionError && <p role="alert" className="mb-3 rounded-sm bg-danger-soft px-3 py-2 text-[13px] text-danger">{actionError}</p>}
          <AuthDeviceList devices={devices} onRevoke={revoke} onRevokeOthers={revokeOthers} busyId={busyId} revokingOthers={revokingOthers} />
        </>
      )}
    </section>
  )
}
