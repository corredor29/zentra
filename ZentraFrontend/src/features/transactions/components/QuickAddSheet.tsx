import { useState } from 'react'
import { CategoryIconTile, cn, formatCop } from '@/shared/ui'

export interface QuickAddCategory { id: string; name: string; icon?: string; colorHex?: string }

export interface QuickAddValues { amount: number; categoryId: string; merchant?: string }

export interface QuickAddFormProps {
  categories: QuickAddCategory[]
  /** RED (≥100%) per API SemaphoreStatus — disabled client-side (hard-block, UI only). */
  blockedCategoryIds: string[]
  onSave: (values: QuickAddValues) => void
  onReassign?: (categoryId: string) => void
  saving?: boolean
}

/** Form body for QuickAddSheet (route page today; bottom sheet later). */
export function QuickAddForm({ categories, blockedCategoryIds, onSave, onReassign, saving }: QuickAddFormProps) {
  const [raw, setRaw] = useState('')
  const [categoryId, setCategoryId] = useState<string>()
  const [merchant, setMerchant] = useState('')
  const amount = Number(raw.replace(/\D/g, '')) || 0
  const blocked = new Set(blockedCategoryIds)
  const canSave = amount > 0 && !!categoryId && !blocked.has(categoryId) && !saving

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => { e.preventDefault(); if (canSave && categoryId) onSave({ amount, categoryId, merchant: merchant.trim() || undefined }) }}
    >
      <label htmlFor="qa-amount" className="block rounded-card bg-[var(--paper)] px-5 py-4 text-[var(--paper-ink)] focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-[var(--focus)]">
        <span className="text-[14px] font-semibold">¿Cuánto gastaste?</span>
        <input
          id="qa-amount" inputMode="numeric" autoComplete="off" placeholder="$ 0"
          value={amount ? formatCop(amount) : ''} onChange={(e) => setRaw(e.target.value)}
          className="display mt-1 w-full bg-transparent text-[clamp(34px,12vw,48px)] outline-none placeholder:text-[var(--paper-ink)] placeholder:opacity-70"
        />
      </label>

      <label htmlFor="qa-merchant" className="field flex flex-col px-4 py-3">
        <span className="kick">Comercio (opcional)</span>
        <input id="qa-merchant" value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder="¿Dónde pagaste?" className="min-h-8 text-[16px]" />
      </label>

      <fieldset>
        <legend className="h-sec mt-3">¿De qué sobre sale?</legend>
        <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(140px,100%),1fr))] gap-2" role="radiogroup" aria-label="Categoría">
          {categories.map((c) => {
            const isBlocked = blocked.has(c.id)
            const selected = c.id === categoryId
            return (
              <button
                key={c.id} type="button" role={isBlocked ? undefined : 'radio'} aria-checked={isBlocked ? undefined : selected}
                onClick={() => (isBlocked ? onReassign?.(c.id) : setCategoryId(c.id))} disabled={isBlocked && !onReassign}
                aria-label={isBlocked ? `${c.name}: categoría agotada, reasignar` : c.name}
                className={cn('press flex min-h-14 items-center gap-1.5 rounded-[14px] px-1.5 text-left text-[14px] font-semibold tracking-[-.01em]', selected ? 'bg-mint text-mintink' : 's1 text-text')}
              >
                <CategoryIconTile iconName={c.icon} colorHex={c.colorHex} size="sm" className="size-8" />
                <span className="min-w-0 flex-1"><span className="line-clamp-2">{c.name}</span>{isBlocked && <span className="block text-[12px] text-danger">Agotado, reasigna</span>}</span>
              </button>
            )
          })}
        </div>
        {blockedCategoryIds.length > 0 && (
          <p className="mt-2 text-[12px] text-muted">Un sobre agotado queda bloqueado hasta que le reasignes saldo.</p>
        )}
      </fieldset>

      <div className="sticky -mx-4 bg-bg px-4 py-3" style={{ bottom: 'calc(70px + max(0px, env(safe-area-inset-bottom) - 8px))' }}>
        <button type="submit" disabled={!canSave} className="cta press h-14 w-full text-[16px] disabled:opacity-50">
          {saving ? 'Guardando…' : amount > 0 ? <>Guardar <span className="num">{formatCop(amount)}</span></> : 'Guardar gasto'}
        </button>
      </div>
    </form>
  )
}
