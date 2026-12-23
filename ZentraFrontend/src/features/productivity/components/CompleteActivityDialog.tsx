import { useState } from 'react'
import { Money, Sheet } from '@/shared/ui'
import type { ActivityItemResponse } from '../types'

export interface CompleteActivityDialogProps {
  activity: ActivityItemResponse | null
  onConfirm: (activity: ActivityItemResponse) => Promise<void> | void
  onClose: () => void
}

export function CompleteActivityDialog({ activity, onConfirm, onClose }: CompleteActivityDialogProps) {
  const [busy, setBusy] = useState(false)
  const amount = activity?.reservedAmount ?? 0
  return (
    <Sheet open={!!activity} onClose={onClose} title={activity ? `Completar "${activity.title}"` : undefined}>
      {activity && (
        <div className="px-2 pb-2">
          <p className="text-[13px] text-muted">
            {amount > 0 ? (
              <>Se registrará un gasto de <span className="num text-text"><Money value={amount} /></span>
                {activity.linkedInstallmentLabel ? <> · Abona cuota <span className="num text-text">{activity.linkedInstallmentLabel}</span></> : null}</>
            ) : 'Marcarás esta actividad como completada.'}
          </p>
          <button
            type="button" disabled={busy} aria-busy={busy}
            className="cta press mt-3 h-12 w-full text-[15px] disabled:opacity-60"
            onClick={async () => { setBusy(true); try { await onConfirm(activity); onClose() } finally { setBusy(false) } }}
          >
            {busy ? 'Completando…' : 'Completar'}
          </button>
          <button type="button" onClick={onClose} className="press tap mt-2 h-11 w-full text-[14px] text-muted">Cancelar</button>
        </div>
      )}
    </Sheet>
  )
}
