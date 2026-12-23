import { cn } from './cn'

export interface SkeletonBlockProps {
  w?: number | string
  h: number | string
  rounded?: 'sm' | 'md' | 'lg' | 'full'
  lines?: number
  className?: string
}

const radius = { sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', full: 'rounded-full' } as const

export function SkeletonBlock({ w = '100%', h, rounded = 'md', lines = 1, className }: SkeletonBlockProps) {
  return (
    <div aria-hidden className="flex flex-col gap-2">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className={cn('animate-pulse bg-line motion-reduce:animate-none', radius[rounded], className)} style={{ width: w, height: h }} />
      ))}
    </div>
  )
}
