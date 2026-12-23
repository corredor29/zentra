import { cn } from './cn'

export interface MoneyProps {
  value: number
  sign?: 'auto' | 'always' | 'never'
  size?: 'sm' | 'md' | 'lg' | 'display'
  muted?: boolean
  className?: string
}

const formatter = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0, minimumFractionDigits: 0 })

const sizeClass = { sm: 'text-sm', md: 'text-base', lg: 'text-h3 font-semibold', display: 'text-display font-bold' } as const

export function formatCop(value: number, sign: MoneyProps['sign'] = 'auto'): string {
  const abs = formatter.format(Math.abs(Math.round(value)))
  const prefix = sign === 'never' ? '' : value < 0 ? '−' : sign === 'always' && value > 0 ? '+' : ''
  return `${prefix}$\u2009${abs}`
}

export function Money({ value, sign = 'auto', size = 'md', muted, className }: MoneyProps) {
  return <span className={cn('num', sizeClass[size], muted ? 'text-muted' : 'text-ink', className)}>{formatCop(value, sign)}</span>
}
