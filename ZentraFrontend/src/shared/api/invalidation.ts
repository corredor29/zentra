import { useEffect, useRef } from 'react'
import { createEmitter } from '@/shared/lib/emitter'

/** Cache keys hooks can subscribe to (refetch on realtime events). */
export type QueryKey = 'dashboard' | 'budgets' | 'transactions' | 'pending' | 'week'

const bus = createEmitter<QueryKey>()

export const invalidate = (...keys: QueryKey[]) => keys.forEach((k) => bus.emit(k))

/** Calls `refetch` whenever any of `keys` is invalidated. */
export function useInvalidation(keys: QueryKey[], refetch: () => void) {
  const ref = useRef(refetch)
  ref.current = refetch
  const sig = keys.join('|')
  useEffect(() => bus.on((k) => { if (sig.split('|').includes(k)) ref.current() }), [sig])
}
