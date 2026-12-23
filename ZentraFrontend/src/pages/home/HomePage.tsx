import { useMemo, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/app/providers/AuthProvider'
import { useDashboard, type CategoryBudgetStatusResponse, type SemaphoreStatus } from '@/features/budgets'
import { usePendingSummary } from '@/features/transactions'
import { ErrorState, EmptyPoster, EmptyRail, EmptyCTA, HomeSkeleton, Sk, LuBell, LuSettings, LuChevronDown, LuLock, LuSmartphone, SkeletonBlock, cn, useSignalItems, useSignals, LuCheck, Sheet } from '@/shared/ui'
import { zArc, zArcTicks } from '@/shared/lib/zArc'

const i = (n: number) => ({ ['--i' as string]: n }) as CSSProperties
const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })
const money = (v: number) => `${v < 0 ? '−' : ''}$ ${nf.format(Math.abs(v))}`
const pad2 = (n: number) => String(n).padStart(2, '0')
const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

/** Copy per API SemaphoreStatus — never derived from math. */
const SEM: Record<SemaphoreStatus, { label: string; bar: string; pct: string }> = {
  GREEN: { label: 'Al día', bar: 'var(--ok)', pct: 'text-text' },
  YELLOW: { label: 'Cuidado', bar: 'var(--warn)', pct: 'text-warn' },
  RED: { label: 'Agotada · bloqueada en app', bar: 'var(--danger)', pct: 'text-danger' },
}

/** `.d-96` hero: "$" superscript, muted thousands dot, muted last 2 digits (mock: $86.400). */
function HeroAmount({ value }: { value: number }) {
  const s = nf.format(Math.abs(value))
  const head = s.length > 2 ? s.slice(0, -2) : ''
  const tail = s.length > 2 ? s.slice(-2) : s
  return (
    <p className="d-96 in" style={i(3)} aria-label={money(value)}>
      <span className="cur">{value < 0 ? '−$' : '$'}</span>
      {head.split('').map((ch, k) => (ch === '.' ? <span key={k} className="text-muted">.</span> : ch))}
      <span className="text-[44px] text-muted tracking-[-.04em]">{tail}</span>
    </p>
  )
}

const R = 110, CX = 136
const TICKS = zArcTicks(R, CX)

function Arc({ spent, pending, remaining, total }: { spent: number; pending: number; remaining: number; total: number }) {
  // Geometry only (ported zArc): [spent, pending, remaining] over SafeToSpendToday.
  const [dSpent, dPend, dMint] = zArc(R, [{ v: spent }, { v: pending }, { v: Math.max(0, remaining) }], total)
  return (
    <svg className="arc2 pointer-events-none absolute -right-[150px] top-[40px] opacity-90 in" style={i(2)} width="272" height="272" viewBox="0 0 272 272" aria-hidden="true">
      <g>{TICKS.map((t, k) => <line key={k} className={cn('tk', t.major && 'm')} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />)}</g>
      <circle className="inner" cx={CX} cy={CX} r="96" />
      <g className="arc" style={{ transformOrigin: `${CX}px ${CX}px` }}>
        <circle className="arc-track" cx={CX} cy={CX} r={R} strokeWidth="10" strokeDasharray="518.4 1000" />
        <circle className="arc-spent" cx={CX} cy={CX} r={R} strokeWidth="4" opacity=".55" style={dSpent} />
        <circle className="arc-pend" cx={CX} cy={CX} r={R} strokeWidth="6" style={dPend} />
        <circle className="arc-mint" cx={CX} cy={CX} r={R} strokeWidth="10" style={dMint} />
      </g>
    </svg>
  )
}

function CategoryRow({ c, idx, onPress }: { c: CategoryBudgetStatusResponse; idx: number; onPress: () => void }) {
  const sem = SEM[c.semaphoreStatus] ?? SEM.GREEN
  const red = c.semaphoreStatus === 'RED'
  const pct = Math.round(c.consumedPercentage)
  return (
    <li className="in" style={i(9 + idx)} data-semaphore={c.semaphoreStatus}>
      <button type="button" onClick={onPress} className="row-ed press w-full text-left">
        <span className="mono text-[10px] text-muted">{pad2(idx + 1)}</span>
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="truncate text-[17px] font-medium tracking-[-.02em]">{c.categoryName}</span>
            {red && <LuLock className="size-3 shrink-0 text-danger" aria-label="Bloqueada" />}
            <span className="meta !tracking-[.08em]">{sem.label}</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="h-[3px] flex-1 bg-white/[.06]"><b className="block h-full" style={{ width: `${Math.min(100, Math.max(0, c.consumedPercentage))}%`, background: sem.bar }} /></div>
            <span className="size-1.5 rounded-full" style={{ background: c.colorHex }} />
          </div>
          <span className="num mt-1 block text-[11px] text-muted">{money(c.spentAmount)} / {money(c.effectiveLimit)}</span>
        </div>
        <span className={cn('num mono text-[22px] tracking-[-.04em]', sem.pct)}>{pct}<span className="text-[11px] text-muted">%</span></span>
      </button>
    </li>
  )
}

/** v2.2 Home — mirrors mocks/home-dashboard.html */
export default function HomePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { state, data, reload } = useDashboard()
  const pending = usePendingSummary()
  const signals = useSignalItems()
  const { dismiss } = useSignals()
  const [inboxOpen, setInboxOpen] = useState(false)
  const inbox = signals.filter((s) => s.inbox)

  const categories = useMemo(() => data?.categoryBudgets ?? [], [data])
  const shown = categories.slice(0, 4)
  const hasRed = categories.some((c) => c.semaphoreStatus === 'RED')
  const daily = data?.dailyStatus

  const date = daily ? new Date(`${daily.date}T12:00:00`) : new Date()
  const monthTag = MONTHS[(data?.month ?? date.getMonth() + 1) - 1]
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const initials = (user?.fullName ?? user?.email ?? '').split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('')
  const clock = new Intl.DateTimeFormat('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())

  // Ticker: only real items — live SignalR banners + API daily facts. No invented events.
  const tickerItems: { t?: string; text: string }[] = [
    ...signals.filter((s) => !s.inbox).map((s) => ({ text: [s.title, s.body].filter(Boolean).join(' · ') })),
    ...(pending.count ? [{ text: `${pending.count} pendiente${pending.count > 1 ? 's' : ''} ${money(pending.totalAmount)}` }] : []),
    ...(daily ? [{ text: `Tope de hoy ${money(daily.safeToSpendToday)}` }] : []),
  ]

  const goSettings = () => navigate('/settings')
  const header = (
    <header className="relative z-10 flex items-center justify-between pt-3 in">
      {state === 'loading' ? <SkeletonBlock h={36} w={150} rounded="full" /> : (
        <button type="button" className="chip-period press" onClick={() => navigate('/budget')}>
          <b>{monthTag}</b><span className="num">día {pad2(date.getDate())}<span className="text-muted">/{daysInMonth}</span></span><LuChevronDown className="size-3.5 text-muted" />
        </button>
      )}
      <div className="flex items-center gap-1">
        <span className="meta mr-1">{clock}</span>
        <button type="button" className="press tap relative grid size-11 place-items-center rounded-[12px] cell" aria-label={`Notificaciones, ${inbox.length} nuevas`} onClick={() => setInboxOpen(true)}>
          <LuBell className="size-[18px]" />
          {inbox.length > 0 && <span className="badge2 num">{pad2(inbox.length)}</span>}
        </button>
        <button type="button" onClick={goSettings} className="press tap grid size-11 place-items-center rounded-full border border-line bg-white/[.04] text-[13px] font-semibold tracking-[-.02em] text-text" aria-label="Perfil y ajustes">
          {initials || <LuSettings className="size-[18px]" />}
        </button>
      </div>
      <Sheet open={inboxOpen} onClose={() => setInboxOpen(false)} title="Notificaciones">
        <div className="px-2 pb-2">
          {inbox.length === 0 && <p className="py-4 text-[14px] text-muted">Estás al día.</p>}
          <ul className="space-y-2">
            {inbox.map((n) => (
              <li key={n.id} className="s2 flex items-start gap-2 p-3">
                <button type="button" className="press min-w-0 flex-1 text-left" onClick={() => { dismiss(n.id); setInboxOpen(false); navigate(n.kind === 'MobilePaymentCaptured' ? '/transactions/pending' : '/budget') }}>
                  <span className={cn('block text-[14px] font-semibold', n.tone === 'danger' ? 'text-danger' : 'text-warn')}>{n.title}</span>
                  <span className="mt-1 block text-[13px] text-muted">{n.body}</span>
                </button>
                <button type="button" aria-label={`Marcar como leída: ${n.title}`} onClick={() => dismiss(n.id)} className="press tap -m-2 grid place-items-center text-muted"><LuCheck className="size-4" /></button>
              </li>
            ))}
          </ul>
        </div>
      </Sheet>
    </header>
  )

  if (state === 'loading') {
    return (
      <div className="relative -mx-4 -mt-4 min-h-[calc(100dvh-180px)] overflow-x-clip px-5" aria-busy="true" aria-label="Cargando tu tablero">
        <div aria-hidden className="grain grain-10" style={{ height: 420, opacity: 0.06 }} />
        <header className="relative z-10 flex items-center justify-between pt-3">
          <Sk className="sk-chip" style={{ width: 118, height: 30, borderRadius: 8 }} />
          <div className="flex items-center gap-2">
            <Sk className="sk-line" style={{ width: 48 }} />
            <Sk style={{ width: 44, height: 44, borderRadius: 12 }} />
          </div>
        </header>
        <HomeSkeleton />
        <span className="sr-only">Cargando…</span>
      </div>
    )
  }

  if (state === 'empty') {
    const monthLong = new Intl.DateTimeFormat('es-CO', { month: 'long' }).format(date)
    const monthCap = monthLong.charAt(0).toUpperCase() + monthLong.slice(1)
    return (
      <div className="relative -mx-4 -mt-4 flex min-h-[calc(100dvh-180px)] flex-col overflow-x-clip px-5">
        {header}
        <EmptyPoster
          word="CERO"
          outlineIndex={1}
          ariaLabel="Cero"
          rail={
            <>
              <EmptyRail label={`${monthTag} ${date.getFullYear()}`} />
              <div className="mt-2 flex items-baseline justify-between in" style={i(1)}>
                <span className="empty-stat">Periodo <em>abierto</em></span>
                <span className="empty-stat">Presupuesto · 0/0</span>
              </div>
            </>
          }
          kicker="BASE · SIN SOBRE"
        >
          <div className="empty-hair mt-5 in" style={i(5)} />
          <div className="empty-split mt-5 in" style={i(6)}>
            <div>
              <p className="empty-sub">{monthCap} aún no tiene presupuesto. Sin sobre no hay tope de hoy ni semáforo.</p>
              <p className="empty-hint mt-3">Crea el presupuesto del mes, asigna cada peso a una categoría y el tope diario aparece solo.</p>
            </div>
            <div className="text-right">
              <p className="d-40 num text-muted/40">$0</p>
              <p className="meta mt-1">RestanteHoy</p>
            </div>
          </div>
          <div className="g4 mt-6 in" style={i(7)}>
            <div className="cell rad-a c2 p-3">
              <p className="meta !text-mint">01</p>
              <p className="mt-2 text-[13px] font-medium leading-tight">Sobre del mes</p>
              <p className="meta mt-1">incomes → categorías</p>
            </div>
            <div className="cell rad-b c2 p-3">
              <p className="meta">02</p>
              <p className="mt-2 text-[13px] font-medium leading-tight">Tope de hoy</p>
              <p className="meta mt-1">SafeToSpendToday</p>
            </div>
          </div>
          <EmptyCTA
            label="Crear presupuesto"
            onPress={() => navigate('/budget/setup')}
            icon="arrow"
            secondary={{ label: '¿Cómo funciona base cero?', onPress: goSettings }}
          />
        </EmptyPoster>
      </div>
    )
  }

  const pendingAmt = daily?.pendingUnreconciledAmount ?? 0
  const spentOnly = daily ? Math.max(0, daily.spentToday - pendingAmt) : 0
  const availPct = daily && daily.safeToSpendToday > 0 ? (daily.remainingToday / daily.safeToSpendToday) * 100 : 0

  return (
    <div className="relative -mx-4 -mt-4 overflow-x-clip px-5">
      <div aria-hidden className="bloom-shard -left-[160px] top-[60px]" />
      <div aria-hidden className="grain grain-10" style={{ height: 520 }} />
      <div aria-hidden className="scan" style={{ height: 520 }} />

      {header}

      <div className="relative z-10">
        <p className="k-idx mt-5 in" style={i(1)}><b>01</b> HOY · Restante en vivo</p>
        {state === 'error' ? <div className="mt-3"><ErrorState message="No pudimos cargar tu tablero." onRetry={() => { void reload() }} /></div> : (
          <section className="relative mt-1">
            {daily && <Arc spent={spentOnly} pending={pendingAmt} remaining={daily.remainingToday} total={daily.safeToSpendToday} />}
            <div className="relative pt-3">
              {daily ? <HeroAmount value={daily.remainingToday} /> : <SkeletonBlock h={80} w={224} />}
              {daily && (
                <div className="mt-3 flex items-center gap-2 in" style={i(4)}>
                  <span className="meta">{nf.format(Math.round(availPct * 10) / 10)}% disponible</span>
                </div>
              )}
            </div>
            {daily && (
              <div className="mt-5 grid grid-cols-[1.4fr_1fr] items-end gap-3 in" style={i(5)}>
                <div className="border-l border-[var(--accent)] pl-3"><p className="meta">Tope de hoy</p><p className="num text-[26px] font-semibold tracking-[-.04em]">{money(daily.safeToSpendToday)}</p></div>
                <div className="text-right">
                  <p className="meta">Gastado</p><p className="num text-[15px]">{money(spentOnly)}</p>
                  {pendingAmt > 0 && <p className="meta mt-1 !text-warn">+ {money(pendingAmt)}<br />por asignar</p>}
                </div>
              </div>
            )}
          </section>
        )}

        {tickerItems.length > 0 && (
          <div className="ticker off-l off-r mt-5 px-5 in" style={i(6)} aria-live="polite">
            <span className="pulse-dot" /><span className="text-mint">EN VIVO</span>
            <div className="overflow-hidden">
              <span className="run text-muted">
                {[...tickerItems, ...tickerItems].map((t, k) => <span key={k}>{t.text}</span>)}
              </span>
            </div>
          </div>
        )}

        {pending.count > 0 && (
          <div className="amber-bar mt-3 flex items-center gap-3 rounded-r-[10px] px-3 py-2.5 in" style={i(7)}>
            <LuSmartphone className="size-4 text-warn" />
            <div className="flex-1 text-[13px] leading-tight">
              <b className="font-medium">{pending.count} {pending.count === 1 ? 'captura pendiente' : 'capturas pendientes'}</b> · {money(pending.totalAmount)}<br />
              <span className="meta !text-warn">ya descontado del tope</span>
            </div>
            <button type="button" onClick={() => navigate('/transactions/pending')} className="press relative z-10 rounded-[8px] border border-[rgba(251,191,36,.4)] px-2.5 py-1.5 text-[12px] text-warn">Asignar</button>
          </div>
        )}

        {data && (
          <>
            <p className="k-idx mt-7 in" style={i(8)}><b>02</b> Este mes</p>
            <div className="g4 mt-3">
              <div className="cell rad-a c3 r2 corner p-4 in" style={i(9)}>
                <p className="meta">Sin asignar</p><p className="d-40 num mt-3">{money(data.unassignedFreeCashFlow)}</p>
                <p className="mt-2 text-[12px] text-muted">Cada peso con trabajo · base cero</p><div className="ticks-x mt-4" />
              </div>
              <div className="cell rad-b c1 nudge p-2.5 text-center in" style={i(10)}><p className="meta">Día</p><p className="num text-[22px] font-semibold">{pad2(date.getDate())}</p></div>
              <div className="cell rad-c c1 p-2.5 text-center in" style={i(11)}><p className="meta">Faltan</p><p className="num text-[22px] font-semibold">{pad2(data.dailyStatus.remainingDaysInMonth)}</p></div>
              <div className="cell rad-c c2 p-3 in" style={i(12)}><p className="meta">Cuotas deuda</p><p className="num mt-1 text-[17px] font-medium">{money(data.totalDebtInstallmentsThisMonth)}</p><p className="meta mt-1">Este mes</p></div>
              <div className="cell rad-a c2 hgrid p-3 in" style={i(13)}><p className="meta">Metas · ahorro</p><p className="num mt-1 text-[17px] font-medium">{money(data.totalSavingsGoalsThisMonth)}</p><p className="meta mt-1">Este mes</p></div>
            </div>
          </>
        )}

        <button type="button" onClick={() => navigate('/budget')} className="k-idx mt-7 w-full text-left in" style={i(14)}>
          <b>03</b> Categorías{categories.length ? ` · ${shown.length} de ${categories.length}` : ''}
        </button>
        <ul className="mt-1 border-b hair">
          {shown.map((c, idx) => <CategoryRow key={c.categoryBudgetId} c={c} idx={idx} onPress={() => navigate(`/budget/categories/${c.categoryId}`)} />)}
        </ul>
        {hasRed && (
          <p className="mt-3 flex gap-2 text-[11.5px] leading-snug text-muted">
            <LuLock className="mt-0.5 size-3.5 shrink-0 text-danger" />
            Las categorías agotadas no admiten gastos hasta que les reasignes saldo.
          </p>
        )}
      </div>
    </div>
  )
}
