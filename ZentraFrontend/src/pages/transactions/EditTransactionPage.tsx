import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BudgetHeader, budgetsApi, useOverdraft } from '@/features/budgets'
import { transactionsApi, useAccounts, type Tx } from '@/features/transactions'
import { dayOf } from '@/local/core'
import { ErrorState, Field, MoneyField, SelectField, SkeletonBlock, useSignals } from '@/shared/ui'

const timeOf = (iso: string) => new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))

export default function EditTransactionPage() {
  const { id = '' } = useParams()
  const [tx, setTx] = useState<Tx | null>()
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  useEffect(() => {
    transactionsApi.get(id).then(setTx, () => setTx(null))
    void budgetsApi.listCategories().then(setCategories)
  }, [id])
  return (
    <section>
      <BudgetHeader title="Editar gasto" backTo="/transactions" />
      {tx === undefined && <SkeletonBlock h={56} lines={5} />}
      {tx === null && <ErrorState message="Este movimiento ya no existe." />}
      {tx && <EditForm tx={tx} categories={categories} />}
    </section>
  )
}

function EditForm({ tx, categories }: { tx: Tx; categories: { id: string; name: string }[] }) {
  const navigate = useNavigate()
  const { push } = useSignals()
  const accounts = useAccounts()
  const overdraft = useOverdraft()
  const isReceipt = tx.source === 'receipt'
  const [amount, setAmount] = useState(Math.abs(tx.amount))
  const [name, setName] = useState(tx.merchant ?? '')
  const [reason, setReason] = useState(tx.note ?? '')
  const [day, setDay] = useState(dayOf(tx.date))
  const [time, setTime] = useState(timeOf(tx.date))
  const [categoryId, setCategoryId] = useState(tx.category?.id ?? '')
  const [accountId, setAccountId] = useState(tx.account?.id ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const canSave = amount > 0 && !!name.trim() && !!day && !!time && !saving

  const save = async () => {
    if (!canSave) return
    setSaving(true); setError(undefined)
    try {
      const sameTime = day === dayOf(tx.date) && time === timeOf(tx.date)
      await transactionsApi.update(tx.id, {
        description: name.trim(), reason: reason.trim() || undefined, totalAmount: amount, categoryId: categoryId || undefined, financialAccountId: accountId || undefined,
        occurredAt: sameTime ? tx.date : new Date(`${day}T${time}:00-05:00`).toISOString(),
      })
      push({ kind: 'DailyLimitUpdated', tone: 'ok', title: 'Gasto corregido' })
      navigate(-1)
    } catch (e) {
      setSaving(false)
      // Money can only be moved between the envelopes of the current month
      if (day.startsWith(dayOf(new Date()).slice(0, 7)) && overdraft.handle(e, () => void save())) return
      setError(e instanceof Error ? e.message : 'No pudimos guardar los cambios.')
    }
  }

  return (
    <form className="flex flex-col gap-3" onSubmit={(e: FormEvent) => { e.preventDefault(); void save() }}>
      <MoneyField label="Monto" value={amount} onValue={setAmount} />
      <Field label={isReceipt ? '¿A quién le enviaste?' : 'Descripción'} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
      {isReceipt && <Field label="Motivo (opcional)" value={reason} maxLength={150} onChange={(e) => setReason(e.target.value)} />}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Fecha" type="date" value={day} max={dayOf(new Date())} onChange={(e) => setDay(e.target.value)} />
        <Field label="Hora" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </div>
      {tx.linkedTo !== 'installment' && tx.linkedTo !== 'goal' && (
        <SelectField label="Sobre" placeholder={tx.category ? undefined : 'Sin sobre'} options={categories} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} />
      )}
      {accounts.length > 1 && <SelectField label="Cuenta" options={accounts} value={accountId} onChange={(e) => setAccountId(e.target.value)} />}
      {error && <p role="alert" className="text-[14px] text-danger">{error}</p>}
      <button type="submit" disabled={!canSave} className="cta press mt-2 h-14 w-full text-[16px] disabled:opacity-50">{saving ? 'Guardando…' : 'Guardar cambios'}</button>
      {overdraft.sheet}
    </form>
  )
}
