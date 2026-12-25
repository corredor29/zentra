import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BudgetHeader, useDashboard, useOverdraft } from '@/features/budgets'
import { useAccounts } from '@/features/transactions'
import { dayOf } from '@/local/core'
import type { listFixed } from '@/local/fixed'
import { ensureDefaultAccountId } from '@/shared/api/accounts'
import { api } from '@/shared/api/http'
import { FIXED_PATHS } from '@/shared/api/paths'
import { useApi } from '@/shared/api/useApi'
import { isNative } from '@/shared/lib/platform'
import { loadReminderPrefs } from '@/shared/lib/reminders'
import {
  CategoryIconTile, ConfirmButton, EmptyEnvelope, ErrorState, Field, HeroEnvelope, LuPlus, MoneyField, SelectField, Sheet, SkeletonBlock, cn, formatCop, useSubmit,
} from '@/shared/ui'

type FixedList = ReturnType<typeof listFixed>
type Fixed = FixedList['items'][number]
const DAYS = Array.from({ length: 31 }, (_, k) => ({ id: String(k + 1), name: `Día ${k + 1}` }))
const STATUS: Record<string, { label: string; cls: string }> = {
  PAID: { label: 'Pagado', cls: 'p-ok' }, SKIPPED: { label: 'No se paga este mes', cls: 'p-mute' }, OVERDUE: { label: 'Vencido', cls: 'p-danger' }, PENDING: { label: 'Por pagar', cls: 'p-warn' },
}

export default function FixedExpensesPage() {
  const navigate = useNavigate()
  const { state, data, reload } = useApi<FixedList>(FIXED_PATHS.all)
  const { state: budgetState, data: budget } = useDashboard()
  const [open, setOpen] = useState<{ item?: Fixed; edit: boolean }>()
  const envelopes = (budget?.categoryBudgets ?? []).map((c) => ({ id: c.categoryId, name: c.categoryName }))
  const close = () => setOpen(undefined)
  const items = data?.items ?? []

  return (
    <section>
      <BudgetHeader title="Gastos fijos" kick="Se apartan solos cada mes" backTo="/" action={items.length > 0 && (
        <button type="button" className="iconbtn press" aria-label="Nuevo gasto fijo" onClick={() => setOpen({ edit: true })}><LuPlus className="size-5" /></button>
      )} />
      {(state === 'loading' || budgetState === 'loading') && <SkeletonBlock h={72} lines={4} />}
      {state === 'error' && <ErrorState message="No pudimos cargar tus gastos fijos." onRetry={reload} />}
      {state === 'ready' && budgetState !== 'loading' && items.length === 0 && (envelopes.length ? (
        <EmptyEnvelope title="Arriendo, internet, Netflix…" description="Anótalos una vez. Zentra aparta esa plata cada mes para que no la gastes por error, y te avisa antes de que venzan."
          action={{ label: 'Agregar gasto fijo', onPress: () => setOpen({ edit: true }) }} />
      ) : (
        <EmptyEnvelope title="Primero crea un sobre" description="Cada gasto fijo sale de un sobre, por ejemplo Vivienda o Servicios." action={{ label: 'Crear presupuesto', onPress: () => navigate('/budget') }} />
      ))}
      {state === 'ready' && data && items.length > 0 && (
        <>
          <HeroEnvelope label="Falta pagar este mes" amount={data.pendingTotal}>
            <p className="text-[14px] font-medium">Tus gastos fijos suman <b className="num">{formatCop(data.monthlyTotal)}</b> al mes</p>
          </HeroEnvelope>
          <ul className="s1 divide mt-6 overflow-hidden">
            {items.map((f) => (
              <li key={f.id}>
                <button type="button" onClick={() => setOpen({ item: f, edit: false })} className="press flex min-h-[68px] w-full items-center gap-3 px-4 py-3 text-left">
                  <CategoryIconTile iconName={f.iconName} colorHex={f.colorHex} />
                  <span className="min-w-0 flex-1"><span className="line-clamp-2 text-[15px] font-semibold text-text">{f.name}</span><span className="meta">Día {f.dueDay} · {f.categoryName}</span></span>
                  <span className="flex shrink-0 flex-col items-end gap-1"><span className="num text-[15px] font-bold text-text">{formatCop(f.paidAmount ?? f.amount)}</span><span className={cn('pill', STATUS[f.status].cls)}>{STATUS[f.status].label}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {isNative && items.length > 0 && !loadReminderPrefs().on && <button type="button" onClick={() => navigate('/settings/reminders')} className="cta2 press mt-4 min-h-12 w-full text-[15px]">Avisarme antes de que venzan</button>}
      <Sheet open={!!open} onClose={close} title={open?.edit ? open.item ? 'Editar gasto fijo' : 'Nuevo gasto fijo' : open?.item?.name} snap={open?.edit ? 'full' : '70%'}>
        {open?.edit && <FixedForm item={open.item} envelopes={envelopes} onDone={close} />}
        {open?.item && !open.edit && <FixedDetail item={open.item} onEdit={() => setOpen({ item: open.item, edit: true })} onDone={close} />}
      </Sheet>
    </section>
  )
}

function FixedDetail({ item, onEdit, onDone }: { item: Fixed; onEdit: () => void; onDone: () => void }) {
  const accounts = useAccounts()
  const overdraft = useOverdraft()
  const [amount, setAmount] = useState(item.amount)
  const [chosen, setAccount] = useState<string>()
  const account = chosen ?? (accounts.find((a) => a.kind !== 'CREDIT_CARD') ?? accounts[0])?.id
  const isPaid = item.status === 'PAID'
  const pay = async (): Promise<void> => {
    try { await api.post(FIXED_PATHS.pay(item.id), { amount, financialAccountId: account ?? await ensureDefaultAccountId() }) } catch (e) {
      if (overdraft.handle(e, () => void main.submit())) return
      throw e
    }
    onDone()
  }
  const main = useSubmit(pay, 'No pudimos registrar el pago.')
  const undo = useSubmit(async () => { await api.post(FIXED_PATHS.unlink(item.id)); onDone() }, 'No pudimos desmarcarlo.')
  const error = main.error ?? undo.error
  return (
    <div className="space-y-3 px-2 pb-2">
      {isPaid || item.status === 'SKIPPED' ? (
        <>
          <p className="text-[15px] text-muted">{isPaid ? <>Pagaste <b className="num text-text">{formatCop(item.paidAmount ?? 0)}</b> este mes. El mes entrante vuelve a aparecer.</> : 'Dijiste que este mes ya estaba pagado. El mes entrante vuelve a aparecer.'}</p>
          <button type="button" disabled={undo.saving} onClick={() => void undo.submit()} className="cta2 press min-h-12 w-full text-[15px]">{isPaid ? 'Ese pago no era este gasto' : 'Sí falta pagarlo'}</button>
        </>
      ) : (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void main.submit() }}>
          <MoneyField label="¿Cuánto pagaste?" value={amount} onValue={setAmount} />
          {accounts.length > 1 && <SelectField label="¿De qué cuenta salió?" options={accounts} value={account} onChange={(e) => setAccount(e.target.value)} />}
          <button type="submit" disabled={main.saving || amount <= 0} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{main.saving ? 'Guardando…' : 'Ya lo pagué'}</button>
        </form>
      )}
      {error && <p role="alert" className="px-1 text-[13px] text-danger">{error}</p>}
      <button type="button" onClick={onEdit} className="press min-h-12 w-full text-[15px] font-semibold text-mint">Editar gasto fijo</button>
      {overdraft.sheet}
    </div>
  )
}

function FixedForm({ item, envelopes, onDone }: { item?: Fixed; envelopes: { id: string; name: string }[]; onDone: () => void }) {
  const today = Number(dayOf(new Date()).slice(8))
  const [name, setName] = useState(item?.name ?? '')
  const [amount, setAmount] = useState(item?.amount ?? 0)
  const [day, setDay] = useState(item ? String(item.dueDay) : '')
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? '')
  const [skip, setSkip] = useState(false)
  const options = item && !envelopes.some((e) => e.id === item.categoryId) ? [...envelopes, { id: item.categoryId, name: item.categoryName }] : envelopes
  const save = useSubmit(async () => {
    const body = { name: name.trim(), amount, dueDay: Number(day), categoryId }
    if (item) await api.put(FIXED_PATHS.one(item.id), body); else await api.post(FIXED_PATHS.all, { ...body, skipThisMonth: skip })
    onDone()
  }, 'No pudimos guardar el gasto fijo.')
  const remove = useSubmit(async () => { await api.delete(FIXED_PATHS.one(item!.id)); onDone() }, 'No pudimos eliminarlo.')
  const error = save.error ?? remove.error
  return (
    <form className="space-y-3 px-2 pb-2" onSubmit={(e) => { e.preventDefault(); void save.submit() }}>
      <Field label="Nombre" value={name} maxLength={80} placeholder="Arriendo, internet…" onChange={(e) => setName(e.target.value)} />
      <MoneyField label="Monto de cada mes" value={amount} onValue={setAmount} />
      <SelectField label="¿Qué día vence?" placeholder="Elige el día" options={DAYS} value={day} onChange={(e) => setDay(e.target.value)} />
      <SelectField label="¿De qué sobre sale?" placeholder="Elige un sobre" options={options} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} />
      {!item && day && Number(day) <= today && (
        <label className="flex min-h-12 items-center gap-3 px-1 text-[15px] text-text"><input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} className="size-5 accent-[var(--accent)]" />Este mes ya lo pagué</label>
      )}
      {error && <p role="alert" className="px-1 text-[13px] text-danger">{error}</p>}
      <button type="submit" disabled={save.saving || !name.trim() || amount <= 0 || !day || !categoryId} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{save.saving ? 'Guardando…' : 'Guardar'}</button>
      {item && <ConfirmButton label="Eliminar gasto fijo" disabled={remove.saving} onConfirm={() => void remove.submit()} />}
    </form>
  )
}
