import { useState } from 'react'

export interface DeleteActivityButtonProps {
  onDelete: () => Promise<void>
  onError: (message: string) => void
}

/** Two taps: the API deletes for good, there is no undo. */
export function DeleteActivityButton({ onDelete, onError }: DeleteActivityButtonProps) {
  const [armed, setArmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const press = async () => {
    if (!armed) { setArmed(true); return }
    setBusy(true)
    try { await onDelete() } catch (e) {
      setBusy(false); setArmed(false)
      onError(e instanceof Error ? e.message : 'No pudimos eliminar la actividad.')
    }
  }
  return (
    <button type="button" disabled={busy} onClick={press} className="press tap h-11 w-full text-[14px] text-danger disabled:opacity-60">
      {busy ? 'Eliminando…' : armed ? 'Toca otra vez para eliminar' : 'Eliminar'}
    </button>
  )
}
