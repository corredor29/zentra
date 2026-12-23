import type { AsyncState } from '@/shared/ui'
import { Money, SkeletonBlock, ErrorState, cn } from '@/shared/ui'
import type { DailySafeToSpendResponse } from '../types'

export interface DailyLimitHeroProps {
  data?: DailySafeToSpendResponse
  state: AsyncState
  onTap?: () => void
  onRetry?: () => void
  className?: string
}

export function DailyLimitHero({ data, state, onTap, onRetry, className }: DailyLimitHeroProps) {
  if (state === 'loading') return <SkeletonBlock h={168} rounded="lg" />
  if (state === 'error' || !data) {
    return <ErrorState message="No pudimos cargar tu límite." onRetry={onRetry} />
  }

  const over = data.remainingToday < 0
  const Wrapper = onTap ? 'button' : 'div'

  return (
    <Wrapper
      {...(onTap ? { type: 'button' as const, onClick: onTap } : {})}
      className={cn(
        'block w-full rounded-lg border border-line bg-card p-4 text-left shadow-[var(--shadow-1)]',
        onTap && 'transition-transform duration-[var(--duration-micro)] active:scale-[.98]',
        className,
      )}
    >
      <p className="text-micro font-medium uppercase tracking-[.04em] text-muted">{over ? 'Te pasaste hoy' : 'Te queda hoy'}</p>
      <div className={cn('mt-1', over && 'text-danger')}>
        {over ? (
          <p className="text-display font-bold num text-danger">
            Te pasaste <Money value={Math.abs(data.remainingToday)} size="display" className="!text-danger" />
          </p>
        ) : (
          <Money value={data.remainingToday} size="display" />
        )}
      </div>
      <p className="mt-1 text-sm text-ink-2">
        Tope de hoy <Money value={data.safeToSpendToday} size="sm" className="font-semibold" />
        {' · '}gastado <Money value={data.spentToday} size="sm" className="font-semibold" />
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3">
        <div>
          <dt className="text-xs text-muted">Comprometido esta semana</dt>
          <dd><Money value={data.totalCommittedInWeek} size="md" className="font-semibold" /></dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Pendiente sin conciliar</dt>
          <dd><Money value={data.pendingUnreconciledAmount} size="md" className="font-semibold" /></dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-muted">Lo reservado ya se descuenta aunque no lo hayas pagado.</p>
    </Wrapper>
  )
}
