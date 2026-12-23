import { useMemo, useRef, useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { BudgetHeader } from '@/features/budgets'
import { PendingTray, TransactionList, groupByDay, useTransactions } from '@/features/transactions'
import {
  EmptyCTA, EmptyPoster, EmptyRail, LuSearch, Sk, TransactionsSkeleton, cn,
} from '@/shared/ui'

type SourceFilter = 'all' | 'mobile' | 'activity'

const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

/** v2.3 filter chips — craft `.chip-filter` / `.is-on`. */
export function TransactionsTabs({
  pendingCount,
  children,
  craft = false,
}: {
  pendingCount: number
  children?: ReactNode
  craft?: boolean
}) {
  if (!craft) {
    return (
      <nav aria-label="Filtros" className="scroll-x -mx-5 flex gap-2 px-5 in">
        <NavLink to="/transactions" end className={({ isActive }) => cn('pill tap press', isActive ? 'p-mint' : 'p-mute')}>Todos</NavLink>
        <NavLink to="/transactions/pending" className={({ isActive }) => cn('pill tap press', isActive ? 'p-mint' : pendingCount ? 'p-warn' : 'p-mute')}>
          {pendingCount > 0 && <i />}Por clasificar{pendingCount ? ` ${pendingCount}` : ''}
        </NavLink>
        {children}
      </nav>
    )
  }
  return (
    <nav aria-label="Filtros" className="flex gap-2 overflow-x-auto pb-1 in" style={{ scrollbarWidth: 'none' }}>
      <NavLink to="/transactions" end className={({ isActive }) => cn('chip-filter tap press', isActive && 'is-on')}>
        {({ isActive }) => (
          <>
            {isActive && <i style={{ width: 6, height: 6, borderRadius: 99, background: 'currentColor', boxShadow: '0 0 8px currentColor', display: 'inline-block' }} />}
            Todos
          </>
        )}
      </NavLink>
      <NavLink
        to="/transactions/pending"
        className={({ isActive }) => cn('chip-filter tap press', isActive && 'is-on', !isActive && pendingCount > 0 && 'text-warn')}
      >
        Por clasificar{pendingCount ? ` ${pendingCount}` : ''}
      </NavLink>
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

  const monthTag = MONTHS[new Date().getMonth()]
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
      className={cn('chip-filter tap press', source === key && 'is-on')}
    >
      {label}
    </button>
  )

  const listState = state === 'ready' && filtered.length === 0 ? 'empty' : state
  const isEmpty = (state === 'ready' || state === 'empty') && txs.length === 0 && pending.length === 0
  const noMatches = state === 'ready' && txs.length > 0 && filtered.length === 0
  const isLoading = state === 'loading'

  if (isLoading) {
    return (
      <section className="pb-8">
        <header className="relative z-10 flex items-end justify-between px-0 pb-3 pt-3" aria-busy="true" aria-label="Cargando movimientos">
          <div>
            <Sk className="sk-line" style={{ width: 140 }} />
            <Sk className="sk-xl mt-2" style={{ width: 180, height: 28 }} />
          </div>
          <Sk style={{ width: 44, height: 44, borderRadius: 12 }} />
        </header>
        <TransactionsSkeleton />
      </section>
    )
  }

  return (
    <section className="pb-8">
      <BudgetHeader
        kick={`${monthLong} · ${txs.length} ${txs.length === 1 ? 'movimiento' : 'movimientos'}`}
        title="Movimientos"
        action={
          <button
            type="button"
            onClick={toggleSearch}
            aria-label={searchOpen ? 'Cerrar búsqueda' : 'Buscar'}
            aria-expanded={searchOpen}
            className={cn('press tap grid size-11 shrink-0 place-items-center rounded-[12px] cell', searchOpen && 'text-mint')}
          >
            <LuSearch className="size-5" />
          </button>
        }
      />
      {searchOpen && (
        <label className="field mb-3 flex items-center gap-2 px-4 py-3">
          <LuSearch className="size-4 shrink-0 text-muted" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar comercio, categoría o cuenta"
            className="text-[15px] placeholder:text-muted"
          />
        </label>
      )}
      <TransactionsTabs pendingCount={pending.length} craft>
        {sourcePill('mobile', 'Captura móvil')}
        {sourcePill('activity', 'Actividades')}
      </TransactionsTabs>

      {isEmpty ? (
        <EmptyPoster
          word="SIN"
          outlineIndex={2}
          ariaLabel="Sin"
          atmosphere
          rail={<EmptyRail label="MOVIMIENTOS" />}
        >
          <div className="mt-1 flex items-baseline gap-3 in" style={{ ['--i' as string]: 4 }}>
            <span className="d-72 num text-muted/25">0</span>
            <span className="meta leading-[14px]">
              movimientos<br /><span className="text-text">en {monthTag}</span>
            </span>
          </div>
          <div className="empty-hair mt-4 in" style={{ ['--i' as string]: 5 }} />
          <p className="empty-sub mt-4 in" style={{ ['--i' as string]: 6 }}>
            El libro de {monthLong.toLowerCase()} está en blanco. Todavía no hay gastos, ingresos ni capturas.
          </p>
          <p className="empty-hint mt-3 in" style={{ ['--i' as string]: 7 }}>
            Registra el primer gasto a mano con el + o deja que una notificación bancaria cree la captura.
          </p>
          <ul className="mt-6 border-t hair in" style={{ ['--i' as string]: 8 }} aria-hidden>
            <li className="flex items-center justify-between py-3 opacity-35">
              <span className="meta">Hoy</span><span className="meta">—</span>
            </li>
            <li className="flex items-center gap-3 border-t hair py-3 opacity-25">
              <span className="size-10 rounded-[12px] cell" />
              <span className="h-2 max-w-[140px] flex-1 rounded sk-soft" style={{ background: 'rgba(255,255,255,.06)' }} />
              <span className="meta">$ —</span>
            </li>
            <li className="flex items-center gap-3 border-t hair py-3 opacity-15">
              <span className="size-10 rounded-[12px] cell" />
              <span className="h-2 max-w-[110px] flex-1 rounded sk-soft" style={{ background: 'rgba(255,255,255,.05)' }} />
              <span className="meta">$ —</span>
            </li>
          </ul>
          <EmptyCTA
            label="Registrar primer gasto"
            icon="plus"
            onPress={() => navigate('/transactions/new')}
            secondary={{ label: 'Activar captura móvil', onPress: () => navigate('/settings') }}
          />
        </EmptyPoster>
      ) : (
        <>
          {(state === 'ready' || state === 'empty') && pending.length > 0 && (
            <PendingTray
              className="mt-4"
              items={pending}
              limit={2}
              onAssign={(id) => navigate(`/transactions/pending?assign=${encodeURIComponent(id)}`)}
              onSeeAll={() => navigate('/transactions/pending')}
            />
          )}
          {noMatches && <p className="mt-6 text-[14px] text-muted">Ningún movimiento coincide con el filtro.</p>}
          <TransactionList
            groups={groups}
            state={listState}
            onRetry={reload}
            emptyOwnedByPage
            monthTag={monthTag}
            onEmptyCta={() => navigate('/transactions/new')}
            onEmptySecondary={() => navigate('/settings')}
          />
        </>
      )}
    </section>
  )
}
