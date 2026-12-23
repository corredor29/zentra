type Listener<T> = (payload: T) => void

export function createEmitter<T = void>() {
  const listeners = new Set<Listener<T>>()
  return {
    on(fn: Listener<T>) { listeners.add(fn); return () => { listeners.delete(fn) } },
    emit(payload: T) { listeners.forEach((fn) => fn(payload)) },
  }
}
