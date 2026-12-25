import { cn } from './cn'

export function Switch({ label, hint, checked, disabled, onChange }: { label: string; hint?: string; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left disabled:opacity-50">
      <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-text">{label}</span>{hint && <span className="mt-0.5 block text-[13px] text-muted">{hint}</span>}</span>
      <span aria-hidden className={cn('flex h-7 w-12 shrink-0 items-center rounded-full border-2 px-0.5 transition-colors', checked ? 'border-transparent bg-mint' : 'border-line-strong bg-s2')}>
        <span className={cn('size-5 rounded-full transition-transform', checked ? 'translate-x-5 bg-mintink' : 'bg-muted')} />
      </span>
    </button>
  )
}
