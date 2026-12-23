import { useEffect, useState } from 'react'
import { Money, Sheet } from '@/shared/ui'
import type { ActivityItemResponse } from '../types'
import { DeleteActivityButton } from './DeleteActivityButton'

export interface CompleteActivityDialogProps {
  activity: ActivityItemResponse | null
  /** Payment options for activities with a cost. */
  accounts: { id: string; name: string }[]
  onConfirm: (activity: ActivityItemResponse, accountId?: string) => Promise<void>
  onMoveToBacklog: (activity: ActivityItemResponse) => Promise<void>
  onDelete: (activity: ActivityItemResponse) => Promise<void>
  onClose: () => void
}

export function CompleteActivityDialog({ activity, accounts, onConfirm, onMoveToBacklog, onDelete, onClose }: CompleteActivityDialogProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const [accountId, setAccountId] = useState<string>()
  const amount = activity?.reservedAmount ?? 0

  useEffect(() => { setError(undefined); setAccountId(undefined) }, [activity])

  const run = async (action: () => Promise<void>) => {
    setBusy(true); setError(undefined)
    try { await action(); onClose() } catch (e) {
      setError(e instanceof Error ? e.message : 'No pudimos guardar el cambio.')
    } finally { setBusy(false) }
  }

  return (
    <Sheet open={!!activity} onClose={onClose} title={activity?.title}>
      {activity && (
        <div className="px-2 pb-2">
          <p className="text-[13px] text-muted">
            {amount > 0 ? (
              <>Al completarla se registrará un gasto de <span className="num text-text"><Money value={amount} /></span>
                {activity.linkedInstallmentLabel ? <> · Abona cuota <span className="num text-text">{activity.linkedInstallmentLabel}</span></> : null}</>
            ) : 'Márcala como completada cuando termines.'}
          </p>
          {amount > 0 && accounts.length > 1 && (
            <label className="field mt-3 block px-4 py-3"><span className="kick">Pagado con</span>
              <select value={accountId ?? accounts[0].id} onChange={(e) => setAccountId(e.target.value)} className="w-full bg-transparent text-[15px] text-text outline-none">
                {accounts.map((a) => <option key={a.id} value={a.id} className="bg-s2">{a.name}</option>)}
              </select>
            </label>
          )}
          {error && <p role="alert" className="mt-3 text-[13px] text-danger">{error}</p>}
          <button
            type="button" disabled={busy} aria-busy={busy}
            className="cta press mt-3 h-12 w-full text-[15px] disabled:opacity-60"
            onClick={() => void run(() => onConfirm(activity, amount > 0 ? accountId ?? accounts[0]?.id : undefined))}
          >
            {busy ? 'Guardando…' : 'Completar'}
          </button>
          <button type="button" disabled={busy} onClick={() => void run(() => onMoveToBacklog(activity))} className="cta2 press tap mt-2 h-11 w-full text-[14px]">Mover a pendientes</button>
          <DeleteActivityButton key={activity.id} onDelete={async () => { await onDelete(activity); onClose() }} onError={setError} />
        </div>
      )}
    </Sheet>
  )
}
