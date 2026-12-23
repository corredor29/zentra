import type { HTMLAttributes } from 'react'
import { cn } from './cn'

export function Sk({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden className={cn('sk', className)} {...rest} />
}

export function HomeSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando inicio">
      <Sk className="h-[212px]" style={{ borderRadius: 18 }} />
      <Sk className="mt-7 h-6 w-32" />
      <div className="env-grid mt-3">{[0, 1, 2, 3].map((k) => <Sk key={k} className="h-[118px]" />)}</div>
    </div>
  )
}

export function TransactionsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando movimientos">
      <Sk className="h-11" />
      <Sk className="mt-6 h-5 w-24" />
      <Sk className="mt-2 h-[196px]" />
      <Sk className="mt-6 h-5 w-24" />
      <Sk className="mt-2 h-[132px]" />
    </div>
  )
}
