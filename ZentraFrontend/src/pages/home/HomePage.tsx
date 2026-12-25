import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BudgetHeader, CategoryEnvelope, CopyMonthOffer, useDashboard } from '@/features/budgets'
import { usePendingSummary } from '@/features/transactions'
import type { listFixed } from '@/local/fixed'
import type { listLoans } from '@/local/loans'
import { FIXED_PATHS, LOAN_PATHS } from '@/shared/api/paths'
import { useApi } from '@/shared/api/useApi'
import {
  EmptyEnvelope, ErrorState, HeroEnvelope, HeroFact, HomeSkeleton, LuBell, LuCheck, LuChevronRight, LuSettings, LuSmartphone,
  Sheet, cn, formatCop, useSignalItems, useSignals,
} from '@/shared/ui'

function MonthRow({ to, label, hint, value, tone }: { to: string; label: string; hint: string; value: ReactNode; tone?: string }) {
  return (
    <li>
      <Link to={to} className="press flex min-h-[60px] items-center gap-3 px-4 py-3">
        <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">{label}</span><span className="meta block">{hint}</span></span>
        <span className={cn('num text-[16px] font-bold', tone)}>{value}</span>
        <LuChevronRight className="size-4 shrink-0 text-muted" />
      </Link>
    </li>
  )
}

export default function HomePage() {
  const navigate = useNavigate()
  const { state, data, reload } = useDashboard()
  const pending = usePendingSummary()
  const { data: fixed } = useApi<ReturnType<typeof listFixed>>(FIXED_PATHS.all)
  const { data: loans } = useApi<ReturnType<typeof listLoans>>(LOAN_PATHS.all)
  const signals = useSignalItems()
  const { dismiss } = useSignals()
  const [inboxOpen, setInboxOpen] = useState(false)
  const inbox = signals.filter((s) => s.inbox)

  const daily = data?.dailyStatus
  // What needs attention first: exhausted, then nearly spent, then the rest in their usual order.
  const categories = useMemo(() => {
    const rank = { RED: 0, YELLOW: 1, GREEN: 2 }
    return [...(data?.categoryBudgets ?? [])].sort((a, b) => rank[a.semaphoreStatus] - rank[b.semaphoreStatus])
  }, [data])
  const shown = categories.slice(0, 6)

  const date = daily ? new Date(`${daily.date}T12:00:00`) : new Date()
  const today = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
  const pendingAmt = daily?.pendingUnreconciledAmount ?? 0
  const spentOnly = daily ? Math.max(0, daily.spentToday - pendingAmt) : 0
  const over = (daily?.remainingToday ?? 0) < 0
  const daysLeft = daily?.remainingDaysInMonth ?? 0

  return (
    <section>
      <BudgetHeader
        title="Hoy" kick={today.charAt(0).toUpperCase() + today.slice(1)}
        action={
          <div className="flex gap-2">
            <button type="button" className="iconbtn press relative" aria-label={`Notificaciones, ${inbox.length} nuevas`} onClick={() => setInboxOpen(true)}>
              <LuBell className="size-5" />
              {inbox.length > 0 && <span className="num absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-mint px-1 text-[11px] font-bold text-mintink">{inbox.length}</span>}
            </button>
            <button type="button" onClick={() => navigate('/settings')} className="iconbtn press" aria-label="Ajustes"><LuSettings className="size-5" /></button>
          </div>
        }
      />

      {state === 'loading' && <HomeSkeleton />}
      {state === 'error' && <ErrorState message="No pudimos cargar tu tablero." onRetry={() => { void reload() }} />}
      {state === 'empty' && <CopyMonthOffer period={data && { id: data.periodId, year: data.year, month: data.month }} onStartOver={() => navigate('/budget/setup')} fallback={(
        <EmptyEnvelope
          title="Llena tu primer sobre"
          description="Reparte tus ingresos entre categorías y Zentra te dirá cuánto puedes gastar cada día."
          action={{ label: 'Crear presupuesto', onPress: () => navigate('/budget/setup') }}
        />
      )} />}

      {state === 'ready' && data && (
        <>
          {daily && (
            <HeroEnvelope
              label={over ? 'Hoy te pasaste por' : 'Hoy puedes gastar'} amount={Math.abs(daily.remainingToday)}
              tone={over ? { bg: '#B5302A', ink: '#FFFFFF' } : undefined}
            >
              <dl className={cn('grid gap-3', pendingAmt > 0 ? 'grid-cols-[1fr_1fr_auto]' : 'grid-cols-2')}>
                <HeroFact label="Tope del día">{formatCop(daily.safeToSpendToday)}</HeroFact>
                <HeroFact label="Gastado">{formatCop(spentOnly)}</HeroFact>
                {pendingAmt > 0 && <HeroFact label="Por asignar">{formatCop(pendingAmt)}</HeroFact>}
              </dl>
            </HeroEnvelope>
          )}

          {pending.count > 0 && (
            <button type="button" onClick={() => navigate('/transactions/pending')} className="press mt-3 flex min-h-[60px] w-full items-center gap-3 alert px-4 py-3 text-left">
              <LuSmartphone className="size-5 shrink-0 text-warn" />
              <span className="min-w-0 flex-1">
                <span className="num block text-[15px] font-semibold">{pending.count === 1 ? '1 pago sin sobre' : `${pending.count} pagos sin sobre`} · {formatCop(pending.totalAmount)}</span>
                <span className="meta block">Ya se descontó de lo que puedes gastar hoy</span>
              </span>
              <span className="text-[14px] font-bold text-warn">Asignar</span>
            </button>
          )}

          <div className="mt-7 flex items-center justify-between">
            <h2 className="h-sec">Tus sobres</h2>
            <Link to="/budget" className="press tap grid place-items-center text-[14px] font-semibold text-mint">{categories.length > shown.length ? `Ver los ${categories.length}` : 'Ver todos'}</Link>
          </div>
          <div className="env-grid mt-1">
            {shown.map((c) => <CategoryEnvelope key={c.categoryBudgetId} category={c} onPress={() => navigate(`/budget/categories/${c.categoryId}`)} />)}
          </div>

          <h2 className="h-sec mt-8">Este mes</h2>
          <ul className="s1 divide mt-3 overflow-hidden">
            <MonthRow to="/budget" label="Sin asignar" hint={`${daysLeft === 1 ? 'Falta 1 día' : `Faltan ${daysLeft} días`} para cerrar el mes`} value={formatCop(data.unassignedFreeCashFlow)} tone={data.unassignedFreeCashFlow < 0 ? 'text-danger' : undefined} />
            <MonthRow to="/fixed" label="Gastos fijos" hint={!fixed?.items.length ? 'Arriendo, internet, Netflix…' : fixed.pendingCount ? `Falta pagar ${fixed.pendingCount}` : 'Todo pagado este mes'} value={fixed?.items.length ? formatCop(fixed.pendingTotal) : 'Agregar'} tone={fixed?.items.length ? undefined : 'text-mint'} />
            <MonthRow to="/debts" label="Cuotas de deuda" hint="Apartadas de tus ingresos" value={formatCop(data.totalDebtInstallmentsThisMonth)} />
            <MonthRow to="/debts" label="Ahorro para metas" hint="Apartado de tus ingresos" value={formatCop(data.totalSavingsGoalsThisMonth)} />
            <MonthRow to="/loans" label="Me deben" hint={loans?.openCount ? 'Lo que prestaste y falta que te paguen' : 'Anota lo que prestas'} value={loans?.openCount ? formatCop(loans.totalOwed) : 'Anotar'} tone={loans?.openCount ? undefined : 'text-mint'} />
          </ul>
          <Link to="/report" className="cta2 press mt-3 flex min-h-12 items-center justify-center text-[15px]">Ver el reporte del mes</Link>
        </>
      )}

      <Sheet open={inboxOpen} onClose={() => setInboxOpen(false)} title="Notificaciones">
        <div className="px-2 pb-2">
          {inbox.length === 0 && <p className="py-4 text-[15px] text-muted">Estás al día.</p>}
          <ul className="space-y-2">
            {inbox.map((n) => (
              <li key={n.id} className="s2 flex items-start gap-2 p-3">
                <button type="button" className="press min-w-0 flex-1 text-left" onClick={() => { dismiss(n.id); setInboxOpen(false); navigate(n.kind === 'MobilePaymentCaptured' ? '/transactions/pending' : '/budget') }}>
                  <span className={cn('block text-[15px] font-semibold', n.tone === 'danger' ? 'text-danger' : 'text-warn')}>{n.title}</span>
                  <span className="mt-1 block text-[13px] text-muted">{n.body}</span>
                </button>
                <button type="button" aria-label={`Marcar como leída: ${n.title}`} onClick={() => dismiss(n.id)} className="press tap -m-2 grid place-items-center text-muted"><LuCheck className="size-4" /></button>
              </li>
            ))}
          </ul>
        </div>
      </Sheet>
    </section>
  )
}
