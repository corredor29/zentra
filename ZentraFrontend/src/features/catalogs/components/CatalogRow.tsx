import type { ReactNode } from 'react'
import { Pressable } from '@/shared/ui'

export interface CatalogRowProps { leading?: ReactNode; title: string; meta?: string; trailing?: ReactNode; onPress?: () => void }

/** Editorial list row (≥56px), read-only for now. */
export function CatalogRow({ leading, title, meta, trailing, onPress }: CatalogRowProps) {
  return (
    <li>
      <Pressable minSize={56} onPress={onPress} className="press w-full justify-start gap-3 px-4 py-3 text-left">
        {leading && <span className="grid size-9 shrink-0 place-items-center rounded-full s2 text-[16px]">{leading}</span>}
        <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-medium">{title}</span>{meta && <span className="block truncate text-[12px] text-muted">{meta}</span>}</span>
        {trailing && <span className="mono shrink-0 text-[11px] text-muted">{trailing}</span>}
      </Pressable>
    </li>
  )
}
