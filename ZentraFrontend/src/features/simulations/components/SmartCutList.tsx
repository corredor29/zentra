import { formatCop } from '@/shared/ui'
import type { SuggestedCut } from '../types'

export function SmartCutList({ cuts }: { cuts: SuggestedCut[] }) {
  if (!cuts.length) return null
  return (
    <>
      <p className="kick mt-7">Recortes inteligentes</p>
      <ul className="mt-2 s1 divide overflow-hidden">
        {cuts.map((c) => (
          <li key={c.categoryId ?? c.categoryName} className="flex min-h-[56px] items-center justify-between px-4">
            <span className="text-[15px]">{c.categoryName}</span>
            <span className="num text-[14px] text-mint">{formatCop(-Math.abs(c.amount))}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
