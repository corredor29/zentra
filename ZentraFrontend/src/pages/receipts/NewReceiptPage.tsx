import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BudgetHeader, ReassignBudgetSheet, blockedCategoryIds, budgetsApi, toReassignSources, toReassignTarget, useDashboard, useOverdraft } from '@/features/budgets'
import { EnvelopePicker, transactionsApi, useAccounts, type CreateReceiptInput, type KnownPerson } from '@/features/transactions'
import { dayOf } from '@/local/core'
import type { ReceiptDraft } from '@/local/receipt'
import { invalidate } from '@/shared/api/invalidation'
import { ApiError } from '@/shared/api/http'
import { EmptyEnvelope, SkeletonBlock, formatCop, useSignals } from '@/shared/ui'

const nowTime = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit' }).format(new Date())
const list = new Intl.ListFormat('es', { type: 'conjunction' })

export default function NewReceiptPage() {
  const { state } = useLocation() as { state: { draft: ReceiptDraft; key: string } | null }
  // A new receipt starts a new form, even when one was already open
  return <ReceiptForm key={state?.key ?? 'manual'} draft={state?.draft} />
}

function ReceiptForm({ draft }: { draft?: ReceiptDraft }) {
  const navigate = useNavigate()
  const { push } = useSignals()
  const { state, data, reassign } = useDashboard()
  const accounts = useAccounts()
  const overdraft = useOverdraft()

  const [raw, setRaw] = useState(draft?.amount ? String(Math.round(draft.amount)) : '')
  const [recipient, setRecipient] = useState(draft?.recipient ?? '')
  const [reason, setReason] = useState(draft?.reason ?? '')
  const [day, setDay] = useState(draft ? draft.day ?? '' : dayOf(new Date()))
  const [time, setTime] = useState(draft ? draft.time ?? '' : nowTime())
  const [chosen, setCategoryId] = useState<string>()
  const [people, setPeople] = useState<KnownPerson[]>([])
  useEffect(() => { void transactionsApi.people().then(setPeople) }, [])
  const [accountId, setAccountId] = useState<string>()
  const [reassignId, setReassignId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const [duplicate, setDuplicate] = useState(false)

  const amount = Number(raw.replace(/\D/g, '')) || 0
  const items = useMemo(() => data?.categoryBudgets ?? [], [data])
  const blocked = blockedCategoryIds(items)
  // The envelope used the last time with this person, until the user picks another
  const known = people.find((p) => p.name.toLowerCase() === recipient.trim().toLowerCase())?.categoryId
  const suggested = known && !blocked.includes(known) && items.some((c) => c.categoryId === known) ? known : undefined
  const categoryId = chosen ?? suggested
  const toFill = items.find((c) => c.categoryId === reassignId)
  const sources = useMemo(() => (toFill ? toReassignSources(items, toFill.categoryBudgetId) : []), [items, toFill])
  const account = accountId ?? (accounts.find((a) => a.kind !== 'CREDIT_CARD') ?? accounts[0])?.id
  const missing = draft ? [!draft.amount && 'el monto', !draft.recipient && 'la persona', !draft.day && 'la fecha', !draft.time && 'la hora'].filter((x): x is string => !!x) : []
  const canSave = amount > 0 && !!recipient.trim() && !!day && !!time && !!categoryId && !blocked.includes(categoryId) && !saving

  const save = async (allowDuplicate = false) => {
    if (!canSave || !categoryId) return
    setSaving(true); setError(undefined); setDuplicate(false)
    try {
      const period = await budgetsApi.getCurrentPeriod()
      const input: CreateReceiptInput = {
        monthlyPeriodId: period.id, financialAccountId: account, categoryId, amount, recipient: recipient.trim(), reason: reason.trim() || undefined,
        occurredAt: new Date(`${day}T${time}:00-05:00`).toISOString(), allowDuplicate,
      }
      await transactionsApi.createReceipt(input)
    } catch (e) {
      setSaving(false)
      if (overdraft.handle(e, () => void save(allowDuplicate))) return
      setDuplicate(e instanceof ApiError && e.code === 'DUPLICATE_PAYMENT')
      setError(e instanceof Error ? e.message : 'No pudimos guardar el gasto.')
      return
    }
    invalidate('transactions', 'dashboard')
    const older = !day.startsWith(dayOf(new Date()).slice(0, 7))
    push({ kind: 'DailyLimitUpdated', tone: 'ok', title: 'Gasto registrado', body: older ? 'Es de otro mes: cambia el mes arriba para verlo.' : undefined })
    navigate('/receipts', { replace: true })
  }

  const input = 'min-h-8 w-full bg-transparent text-[16px] outline-none'
  return (
    <section>
      <BudgetHeader title={draft ? 'Revisa tu comprobante' : 'Nuevo comprobante'} backTo="/receipts" />
      {state === 'loading' ? <SkeletonBlock h={56} lines={5} /> : items.length === 0 ? (
        <EmptyEnvelope
          title="Primero crea un sobre" description="Cada gasto sale de un sobre. Crea el primero y vuelve a subir tu comprobante."
          action={{ label: 'Crear presupuesto', onPress: () => navigate('/budget/setup') }}
        />
      ) : (
        <form className="flex flex-col gap-3" onSubmit={(e: FormEvent) => { e.preventDefault(); void save() }}>
          {(draft?.isInflow || draft?.isAmountDoubtful || missing.length > 0) && (
            <p role="status" className="alert rounded-card px-4 py-3 text-[14px] font-medium">
              {[
                draft?.isInflow && 'Parece dinero que recibiste. Aquí solo se registran gastos.',
                draft?.isAmountDoubtful && 'El monto no se leyó con claridad: compáralo con tu comprobante.',
                missing.length > 0 && `No pudimos leer ${list.format(missing)}. Complétalo tú.`,
              ].filter(Boolean).join(' ')}
            </p>
          )}
          <label className="block rounded-card bg-[var(--paper)] px-5 py-4 text-[var(--paper-ink)] focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-[var(--focus)]">
            <span className="text-[14px] font-semibold">Monto</span>
            <input
              inputMode="numeric" autoComplete="off" placeholder="$ 0" value={amount ? formatCop(amount) : ''} onChange={(e) => setRaw(e.target.value)}
              className="display mt-1 w-full bg-transparent text-[clamp(34px,12vw,48px)] outline-none placeholder:text-[var(--paper-ink)] placeholder:opacity-70"
            />
          </label>
          <label className="field flex flex-col px-4 py-3">
            <span className="kick">¿A quién le enviaste?</span>
            <input value={recipient} maxLength={80} onChange={(e) => setRecipient(e.target.value)} placeholder="Persona o comercio" list="people" className={input} />
            <datalist id="people">{people.map((p) => <option key={p.name} value={p.name} />)}</datalist>
          </label>
          <label className="field flex flex-col px-4 py-3">
            <span className="kick">Motivo (opcional)</span>
            <input value={reason} maxLength={150} onChange={(e) => setReason(e.target.value)} placeholder="Almuerzo, arriendo, mercado…" className={input} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="field flex min-w-0 flex-col px-4 py-3"><span className="kick">Fecha</span><input type="date" value={day} max={dayOf(new Date())} onChange={(e) => setDay(e.target.value)} className={input} /></label>
            <label className="field flex min-w-0 flex-col px-4 py-3"><span className="kick">Hora</span><input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={input} /></label>
          </div>
          {accounts.length > 1 && (
            <label className="field flex flex-col px-4 py-3">
              <span className="kick">¿De qué cuenta salió?</span>
              <select value={account} onChange={(e) => setAccountId(e.target.value)} className={input}>{accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
            </label>
          )}
          <EnvelopePicker
            categories={items.map((c) => ({ id: c.categoryId, name: c.categoryName, icon: c.iconName, colorHex: c.colorHex }))}
            blockedCategoryIds={blocked} value={categoryId} onChange={setCategoryId} onReassign={setReassignId}
          />
          {!chosen && suggested && <p role="status" className="text-[14px] text-muted">Es el sobre que usaste la última vez con {recipient.trim()}.</p>}
          <div className="sticky -mx-4 bg-bg px-4 py-3" style={{ bottom: 'calc(70px + max(0px, env(safe-area-inset-bottom) - 8px))' }}>
            {error && <p role="alert" className="mb-2 text-[14px] text-danger">{error}</p>}
            {duplicate
              ? <button type="button" onClick={() => void save(true)} className="cta press h-14 w-full text-[16px]">Es otro pago, guardar</button>
              : <button type="submit" disabled={!canSave} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{saving ? 'Guardando…' : amount > 0 ? <>Guardar <span className="num">{formatCop(amount)}</span></> : 'Guardar gasto'}</button>}
          </div>
        </form>
      )}
      <ReassignBudgetSheet open={!!toFill} target={toFill ? toReassignTarget(toFill) : null} sources={sources} onConfirm={reassign} onClose={() => setReassignId(null)} />
      {overdraft.sheet}
    </section>
  )
}
