import { useState } from 'react'
import { CategoryIcon, cn, formatCop } from '@/shared/ui'

export interface QuickAddCategory { id: string; name: string; icon?: string }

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
      <label htmlFor="qa-amount" className="field flex flex-col px-4 py-4 in">
        <span className="kick">Monto</span>
        <input
          id="qa-amount" inputMode="numeric" pattern="[0-9]*" autoComplete="off" placeholder="$ 0"
          value={amount ? formatCop(amount) : ''} onChange={(e) => setRaw(e.target.value)}
          className="display mt-2 text-[40px] placeholder:text-muted"
        />
        <span className="mt-2 text-[12px] text-muted">Se descuenta de tu tope diario al guardar</span>
      </label>

      <label htmlFor="qa-merchant" className="field flex flex-col px-4 py-3 in" style={{ ['--i' as string]: 1 }}>
        <span className="kick">Comercio (opcional)</span>
        <input id="qa-merchant" value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder="¿Dónde pagaste?" className="text-[15px] placeholder:text-muted" />
      </label>

      <fieldset className="in" style={{ ['--i' as string]: 2 }}>
        <legend className="kick mt-2">Categoría</legend>
        <div className="mt-2 grid grid-cols-3 gap-2 text-[13px]" role="radiogroup" aria-label="Categoría">
          {categories.map((c) => {
            const isBlocked = blocked.has(c.id)
            const selected = c.id === categoryId
            if (isBlocked) return (
              <button
                key={c.id} type="button" onClick={() => onReassign?.(c.id)} disabled={!onReassign}
                aria-label={`${c.name}: categoría agotada, reasignar`}
                className="tap s1 px-1 py-2 text-muted opacity-60"
              >
                <span className="flex flex-col items-center gap-1"><CategoryIcon name={c.icon} className="size-4 text-mint" /><span className="block truncate">{c.name}</span></span>
                <span className="text-[10px] text-danger">Agotada · Reasignar</span>
              </button>
            )
            return (
              <button
                key={c.id} type="button" role="radio" aria-checked={selected} onClick={() => setCategoryId(c.id)}
                className={cn('press tap truncate px-1 py-3', selected ? 'rounded-card border border-[color:var(--accent)] bg-mintsoft text-mint' : 's1 text-text')}
              >
                <span className="inline-flex items-center gap-1"><CategoryIcon name={c.icon} className="size-3.5 shrink-0" /><span className="truncate">{c.name}</span></span>
              </button>
            )
          })}
        </div>
        {blockedCategoryIds.length > 0 && (
          <p className="mt-2 text-[12px] text-muted">Las categorías agotadas quedan bloqueadas hasta reasignar presupuesto.</p>
        )}
      </fieldset>

      <div className="sticky bottom-0 -mx-5 mt-2 bg-[linear-gradient(0deg,var(--bg)_70%,transparent)] px-5 pt-4 pb-3">
        <button type="submit" disabled={!canSave} className="cta press h-14 w-full text-[16px] disabled:opacity-50">
          {saving ? 'Guardando…' : amount > 0 ? <>Guardar <span className="num">{formatCop(amount)}</span></> : 'Guardar gasto'}
        </button>
      </div>
    </form>
  )
}
