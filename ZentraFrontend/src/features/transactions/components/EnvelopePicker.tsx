import { CategoryIconTile, cn } from '@/shared/ui'

export interface QuickAddCategory { id: string; name: string; icon?: string; colorHex?: string }

export interface EnvelopePickerProps {
  categories: QuickAddCategory[]
  /** Used up: they cannot be chosen until money is moved into them. */
  blockedCategoryIds: string[]
  value?: string
  onChange: (categoryId: string) => void
  onReassign?: (categoryId: string) => void
}

export function EnvelopePicker({ categories, blockedCategoryIds, value, onChange, onReassign }: EnvelopePickerProps) {
  const blocked = new Set(blockedCategoryIds)
  return (
    <fieldset>
      <legend className="h-sec mt-3">¿De qué sobre sale?</legend>
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(140px,100%),1fr))] gap-2" role="radiogroup" aria-label="Categoría">
        {categories.map((c) => {
          const isBlocked = blocked.has(c.id)
          const selected = c.id === value
          return (
            <button
              key={c.id} type="button" role={isBlocked ? undefined : 'radio'} aria-checked={isBlocked ? undefined : selected}
              onClick={() => (isBlocked ? onReassign?.(c.id) : onChange(c.id))} disabled={isBlocked && !onReassign}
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
  )
}
