import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { LuChevronsUpDown } from '@/shared/ui'
import type { ReassignInput, ReassignSource, ReassignTarget } from '../types'

export interface ReassignBudgetSheetProps {
  open: boolean
  target: ReassignTarget | null
  sources: ReassignSource[]
  onConfirm: (input: ReassignInput) => Promise<void> | void
  onClose: () => void
  /** Forced (hard-block RED): no backdrop dismiss / Escape. Defaults true (mock: "forzado al 100%"). */
  forced?: boolean
}

const STEP = 10_000
const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

/** Suggest enough to leave 100% (strictly above deficit), capped by source available. */
function suggest(deficit: number, available: number) {
  const needed = Math.ceil((deficit + 1) / STEP) * STEP
  return Math.min(needed, available)
}

/** Mock budget.html ReassignBudgetSheet (v2.2). Same period; API reassign via onConfirm. */
export function ReassignBudgetSheet({ open, target, sources, onConfirm, onClose, forced = true }: ReassignBudgetSheetProps) {
  const [fromId, setFromId] = useState<string>()
  const [raw, setRaw] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string>()

  const source = useMemo(() => sources.find((s) => s.id === fromId), [sources, fromId])
  const amount = Number(raw.replace(/\D/g, '')) || 0

  useEffect(() => {
    if (!open || !target) return
    const first = sources[0]
    setFromId(first?.id)
    setRaw(first ? String(suggest(target.deficit, first.available)) : '')
    setServerError(undefined)
    setSubmitting(false)
  }, [open, target, sources])

  useEffect(() => {
    if (!open || forced) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, forced, onClose])

  const selectSource = (id: string) => {
    const s = sources.find((x) => x.id === id)
    setFromId(id)
    setServerError(undefined)
    if (target && s) setRaw(String(suggest(target.deficit, s.available)))
  }

  const insufficient = !!source && amount > source.available
  const error = insufficient ? 'Fondos insuficientes en la categoría de origen.' : serverError
  const canSubmit = !!target && !!source && amount > 0 && !insufficient && !submitting

  const submit = async () => {
    if (!canSubmit || !target || !source) return
    setSubmitting(true)
    setServerError(undefined)
    try {
      await onConfirm({ fromId: source.id, toId: target.id, movedAmount: amount })
      onClose()
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'No pudimos reasignar. Intenta de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!open || !target) return null
  return createPortal(
    <div className="fixed inset-0 z-50" role="presentation">
      <div className="absolute inset-0 bg-black/50" onClick={forced ? undefined : onClose} />
      <section
        className="sheet absolute inset-x-0 bottom-0 mx-auto w-full max-w-[480px] border-t hair bg-s2 px-5 pt-3"
        style={{ paddingBottom: 'max(32px, env(safe-area-inset-bottom))' }}
        role="dialog" aria-modal="true" aria-label="Reasignar presupuesto"
      >
        <div className="mx-auto h-1 w-9 rounded-full bg-[var(--line2)]" aria-hidden />
        <div className="mt-4 flex items-start justify-between gap-3">
          <p className="kick">{target.name} · llegaste al 100%</p>
          <button type="button" onClick={onClose} className="-mt-3 -mr-2 min-h-11 px-2 text-[13px] text-muted">Ahora no</button>
        </div>
        <h2 className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-text">Reasignar desde otra categoría</h2>
        <p className="mt-1 text-[13px] text-muted">Nuevos gastos en {target.name} quedan bloqueados en la app hasta reasignar. Mismo período.</p>

        {sources.length === 0 ? (
          <p className="mt-4 rounded-[16px] bg-[var(--warn-soft)] px-4 py-3 text-[13px] text-warn">No hay categorías con saldo disponible este mes.</p>
        ) : (
          <div className="mt-4 space-y-2">
            <label className="field relative flex items-center justify-between px-4 py-3">
              <span>
                <span className="kick">Desde</span>
                <span className="block text-[15px] text-text">{source?.name} · disponible <span className="num">$ {nf.format(source?.available ?? 0)}</span></span>
              </span>
              <LuChevronsUpDown className="size-4 text-muted" />
              <select
                aria-label="Categoría de origen"
                value={fromId}
                onChange={(e) => selectSource(e.target.value)}
                className="absolute inset-0 cursor-pointer opacity-0"
              >
                {sources.map((s) => <option key={s.id} value={s.id}>{s.name} · disponible $ {nf.format(s.available)}</option>)}
              </select>
            </label>
            <label className="field block px-4 py-3" style={error ? { borderColor: 'var(--danger)' } : undefined}>
              <span className="kick">Monto</span>
              <span className="flex items-baseline gap-1">
                <span className="text-muted">$</span>
                <input
                  inputMode="numeric" pattern="[0-9]*" autoComplete="off"
                  value={amount ? nf.format(amount) : ''} placeholder="0"
                  onChange={(e) => { setRaw(e.target.value); setServerError(undefined) }}
                  aria-invalid={!!error || undefined}
                  aria-describedby={error ? 'reassign-error' : undefined}
                  className="num text-[28px] font-semibold tracking-[-0.03em]"
                />
              </span>
            </label>
          </div>
        )}

        <button type="button" disabled={!canSubmit} onClick={submit} className="cta press mt-5 h-14 w-full text-[16px] disabled:opacity-50">
          {submitting ? 'Moviendo…' : `Mover $ ${nf.format(amount)} a ${target.name}`}
        </button>
        {error
          ? <p id="reassign-error" role="alert" className="mt-2 text-center text-[12px] text-danger">{error}</p>
          : <p className="mt-2 text-center text-[12px] text-muted">Monto ≤ disponible{source && <> · <span className="num">$ {nf.format(source.available)}</span></>}</p>}
      </section>
    </div>,
    document.body,
  )
}
