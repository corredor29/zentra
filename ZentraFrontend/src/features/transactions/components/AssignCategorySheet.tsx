import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { LuCheck, LuChevronsUpDown, cn, formatCop } from '@/shared/ui'
import type { CatalogAccount, CatalogCategory, PendingMobileNotificationResponse } from '../types'

export interface AssignCategoryInput {
  txId: string
  categoryId: string
  accountId: string
  merchant?: string
  saveCategoryAsDefaultForMerchant: boolean
}

export interface AssignCategorySheetProps {
  open: boolean
  tx: PendingMobileNotificationResponse | null
  categories: CatalogCategory[]
  accounts: CatalogAccount[]
  /** Hard-block: RED categories disabled (API SemaphoreStatus). */
  blockedCategoryIds?: string[]
  onReassign?: (categoryId: string) => void
  onAssign: (input: AssignCategoryInput) => Promise<void> | void
  onClose: () => void
}

/** Mock transactions.html AssignCategorySheet (v2.2). */
export function AssignCategorySheet({ open, tx, categories, accounts, blockedCategoryIds = [], onReassign, onAssign, onClose }: AssignCategorySheetProps) {
  const [categoryId, setCategoryId] = useState<string>()
  const [accountId, setAccountId] = useState<string>()
  const [merchant, setMerchant] = useState('')
  const [saveDefault, setSaveDefault] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const blocked = new Set(blockedCategoryIds)

  useEffect(() => {
    if (!open || !tx) return
    setCategoryId(tx.suggestedCategoryId && !blockedCategoryIds.includes(tx.suggestedCategoryId) ? tx.suggestedCategoryId : undefined)
    setAccountId(accounts.find((a) => tx.institutionName && a.name.startsWith(tx.institutionName))?.id)
    setMerchant(tx.extractedMerchantName ?? '')
    setSaveDefault(true); setError(undefined); setSaving(false)
  }, [open, tx]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const submit = async () => {
    if (!tx || !categoryId || !accountId) return
    setSaving(true); setError(undefined)
    try {
      await onAssign({ txId: tx.logId, categoryId, accountId, merchant: merchant.trim() || undefined, saveCategoryAsDefaultForMerchant: saveDefault })
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No pudimos asignar la categoría.')
    } finally { setSaving(false) }
  }

  if (!open || !tx) return null
  const account = accounts.find((a) => a.id === accountId)
  const canSubmit = !!categoryId && !!accountId && !saving

  return createPortal(
    <div className="fixed inset-0 z-50" role="presentation">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <section
        className="sheet absolute inset-x-0 bottom-0 mx-auto max-h-[88dvh] w-full max-w-[480px] overflow-y-auto overscroll-contain border-t hair bg-s2 px-5 pt-3"
        style={{ paddingBottom: 'max(32px, env(safe-area-inset-bottom))' }}
        role="dialog" aria-modal="true" aria-label="Asignar categoría"
      >
        <div className="mx-auto h-1 w-9 rounded-full bg-[var(--line2)]" aria-hidden />
        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="kick truncate">{tx.extractedMerchantName ? `${tx.institutionName} · ${tx.extractedMerchantName}` : `Compra ${tx.institutionName}`}</p>
            <p className="display mt-1 text-[40px] text-text">{formatCop(-tx.extractedAmount)}</p>
          </div>
          <span className="pill p-warn"><i />Pendiente</span>
        </div>
        <p className="mt-2 text-[12px] text-muted">Ya descontado de tu tope diario · descuento preventivo aplicado</p>

        <label className="field mt-4 flex flex-col px-4 py-3">
          <span className="kick">Comercio</span>
          <input value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder="¿Dónde pagaste?" className="text-[15px] placeholder:text-muted" />
        </label>

        <p className="kick mt-5">Categoría</p>
        {categories.length === 0 && (
          <p className="mt-1 text-[14px]">Aún no tienes sobres. <Link to="/budget/setup" className="inline-flex min-h-11 items-center font-semibold text-mint">Crear el primero</Link></p>
        )}
        <div className="mt-2 grid grid-cols-3 gap-2 text-[13px]" role="radiogroup" aria-label="Categoría">
          {categories.map((c) => blocked.has(c.id) ? (
            <button key={c.id} type="button" onClick={() => onReassign?.(c.id)} aria-label={`${c.name}: agotada, reasignar`} className="tap s1 px-1 py-2 text-muted opacity-60">
              <span className="block truncate">{c.name}</span>
              <span className="text-[10px] text-danger">Agotada · Reasignar</span>
            </button>
          ) : (
            <button
              key={c.id} type="button" role="radio" aria-checked={categoryId === c.id} onClick={() => setCategoryId(c.id)}
              className={cn('press tap truncate px-1 py-3 text-[14px] font-semibold', categoryId === c.id ? 'rounded-card bg-mint text-mintink' : 's1 text-text')}
            >
              {c.name}
            </button>
          ))}
        </div>

        <label className="field relative mt-3 flex items-center justify-between px-4 py-3">
          <span className="min-w-0">
            <span className="kick">Cuenta</span>
            <span className={cn('block truncate text-[15px]', account ? 'text-text' : 'text-muted')}>{account?.name ?? 'Elige una cuenta'}</span>
          </span>
          <LuChevronsUpDown className="size-4 shrink-0 text-muted" />
          <select
            aria-label="Cuenta" value={accountId ?? ''} onChange={(e) => setAccountId(e.target.value || undefined)}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            <option value="">Elige una cuenta</option>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>

        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-[13px] text-muted">
          <input type="checkbox" checked={saveDefault} onChange={(e) => setSaveDefault(e.target.checked)} className="peer sr-only" />
          <span aria-hidden className={cn('grid size-5 shrink-0 place-items-center rounded-[6px] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)]', saveDefault ? 'bg-mint text-mintink' : 'border hair bg-s1')}>
            {saveDefault && <LuCheck className="size-3.5" />}
          </span>
          Usar esta categoría por defecto para este comercio
        </label>

        {error && <p role="alert" className="mt-2 text-[13px] text-danger">{error}</p>}
        <button type="button" onClick={submit} disabled={!canSubmit} className="cta press mt-5 h-14 w-full text-[16px] disabled:opacity-50">
          {saving ? 'Asignando…' : 'Asignar categoría'}
        </button>
      </section>
    </div>,
    document.body,
  )
}
