import { useMemo, useRef, useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { BudgetHeader } from '@/features/budgets'
import { PendingTray, TransactionList, groupByDay, useTransactions } from '@/features/transactions'
import { EmptyEnvelope, ErrorState, LuSearch, TransactionsSkeleton, cn } from '@/shared/ui'

type SourceFilter = 'all' | 'mobile' | 'activity'

/** Shared by the list and the pending page. */
export function TransactionsTabs({ pendingCount, children }: { pendingCount: number; children?: ReactNode }) {
  const chip = ({ isActive }: { isActive: boolean }) => cn('chip-filter press', isActive && 'is-on')
  return (
    <nav aria-label="Filtros" className="scroll-x -mx-4 flex gap-2 px-4">
      <NavLink to="/transactions" end className={chip}>Todos</NavLink>
      <NavLink to="/transactions/pending" className={chip}>Por clasificar{pendingCount ? ` (${pendingCount})` : ''}</NavLink>
      {children}
    </nav>
  )
}

const monthName = () => {
  const m = new Intl.DateTimeFormat('es-CO', { month: 'long', timeZone: 'America/Bogota' }).format(new Date())
  return m.charAt(0).toUpperCase() + m.slice(1)
}

export default function TransactionsPage() {
  const navigate = useNavigate()
  const { state, txs, pending, reload } = useTransactions()
  const [source, setSource] = useState<SourceFilter>('all')
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  const monthLong = monthName()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return txs.filter((t) =>
      (source === 'all' || t.source === source) &&
      (!q || [t.merchant, t.category?.name, t.account?.name, t.note].some((v) => v?.toLowerCase().includes(q))))
  }, [txs, source, query])
  const groups = useMemo(() => groupByDay(filtered), [filtered])

  const toggleSearch = () => {
    setSearchOpen((o) => { if (o) setQuery(''); return !o })
    requestAnimationFrame(() => searchRef.current?.focus())
  }
  const sourcePill = (key: Exclude<SourceFilter, 'all'>, label: string) => (
    <button
      type="button"
      aria-pressed={source === key}
      onClick={() => setSource((s) => (s === key ? 'all' : key))}
      className={cn('chip-filter press', source === key && 'is-on')}
    >
      {label}
    </button>
  )

  const isEmpty = (state === 'ready' || state === 'empty') && txs.length === 0 && pending.length === 0
  const noMatches = state === 'ready' && txs.length > 0 && filtered.length === 0

  return (
    <section>
      <BudgetHeader
        kick={state === 'loading' ? undefined : `${monthLong} · ${txs.length} ${txs.length === 1 ? 'movimiento' : 'movimientos'}`}
        title="Movimientos"
        action={
          <button type="button" onClick={toggleSearch} aria-label={searchOpen ? 'Cerrar búsqueda' : 'Buscar'} aria-expanded={searchOpen} className={cn('iconbtn press', searchOpen && 'text-mint')}>
            <LuSearch className="size-5" />
          </button>
        }
      />
      {searchOpen && (
        <label className="field mb-3 flex min-h-12 items-center gap-2 px-4">
          <LuSearch className="size-4 shrink-0 text-muted" />
          <input ref={searchRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar movimientos" placeholder="Comercio, categoría o cuenta" className="text-[16px]" />
        </label>
      )}
      {state === 'loading' ? <TransactionsSkeleton /> : (
        <TransactionsTabs pendingCount={pending.length}>
          {sourcePill('mobile', 'Captura móvil')}
          {sourcePill('activity', 'Actividades')}
        </TransactionsTabs>
      )}
      {state === 'error' && <div className="mt-4"><ErrorState message="No pudimos cargar tus movimientos." onRetry={reload} /></div>}
      {isEmpty && (
        <EmptyEnvelope
          title={`${monthLong} está en blanco`}
          description="Registra tu primer gasto a mano o deja que los avisos de tu banco lo hagan por ti."
          action={{ label: 'Registrar primer gasto', onPress: () => navigate('/transactions/new') }}
          secondary={{ label: 'Activar captura móvil', onPress: () => navigate('/settings') }}
        />
      )}
      {(state === 'ready' || state === 'empty') && (
        <PendingTray
          className="mt-4" items={pending} limit={2}
          onAssign={(id) => navigate(`/transactions/pending?assign=${encodeURIComponent(id)}`)}
          onSeeAll={() => navigate('/transactions/pending')}
        />
      )}
      {noMatches && <p className="mt-6 text-[15px] text-muted">Ningún movimiento coincide con el filtro.</p>}
      {state === 'ready' && <TransactionList groups={groups} />}
    </section>
  )
}
