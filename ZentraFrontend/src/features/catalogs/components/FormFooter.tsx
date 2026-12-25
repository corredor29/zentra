import { ConfirmButton, useSubmit } from '@/shared/ui'

/** Save button of the catalog forms and, when the item exists, the one that deletes it. */
export function FormFooter({ save, ready, label, onRemove, removeLabel }: { save: ReturnType<typeof useSubmit>; ready: boolean; label: string; onRemove?: () => Promise<void>; removeLabel?: string }) {
  const remove = useSubmit(async () => { await onRemove?.() }, 'No pudimos eliminarlo.')
  const error = save.error ?? remove.error
  return (
    <>
      {error && <p role="alert" className="px-1 text-[13px] text-danger">{error}</p>}
      <button type="submit" disabled={!ready || save.saving} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{save.saving ? 'Guardando…' : label}</button>
      {onRemove && <ConfirmButton label={removeLabel ?? 'Eliminar'} disabled={remove.saving} onConfirm={() => void remove.submit()} />}
    </>
  )
}
