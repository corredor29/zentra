import { useState } from 'react'
import { cn } from './cn'

/** Deletes on the second tap. */
export function ConfirmButton({ label, confirmLabel = 'Toca otra vez para eliminar', onConfirm, disabled, className }: { label: string; confirmLabel?: string; onConfirm: () => void; disabled?: boolean; className?: string }) {
  const [armed, setArmed] = useState(false)
  return (
    <button type="button" disabled={disabled} onBlur={() => setArmed(false)} onClick={() => { if (armed) { setArmed(false); onConfirm() } else setArmed(true) }}
      className={cn('press min-h-12 w-full rounded-[14px] text-[15px] font-semibold text-danger', armed && 'bg-danger-soft', className)}>
      {armed ? confirmLabel : label}
    </button>
  )
}
