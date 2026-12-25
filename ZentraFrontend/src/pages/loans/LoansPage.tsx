import { useState } from 'react'
import { BudgetHeader } from '@/features/budgets'
import { dayOf } from '@/local/core'
import type { listLoans } from '@/local/loans'
import { api } from '@/shared/api/http'
import { LOAN_PATHS } from '@/shared/api/paths'
import { useApi } from '@/shared/api/useApi'
import { ConfirmButton, EmptyEnvelope, ErrorState, Field, HeroEnvelope, LuPlus, MoneyField, Sheet, SkeletonBlock, cn, formatCop, useSubmit } from '@/shared/ui'

type LoanList = ReturnType<typeof listLoans>
type Loan = LoanList['items'][number]
const short = (day: string) => new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(day)).replace('.', '')

export default function LoansPage() {
  const { state, data, reload } = useApi<LoanList>(LOAN_PATHS.all)
  const [open, setOpen] = useState<{ id?: string; edit: boolean }>()
  const close = () => setOpen(undefined)
  const items = data?.items ?? []
  const item = items.find((l) => l.id === open?.id)

  return (
    <section>
      <BudgetHeader title="Me deben" kick="No cambia tus sobres" backTo="/" action={items.length > 0 && (
        <button type="button" className="iconbtn press" aria-label="Nuevo préstamo" onClick={() => setOpen({ edit: true })}><LuPlus className="size-5" /></button>
      )} />
      {state === 'loading' && <SkeletonBlock h={72} lines={4} />}
      {state === 'error' && <ErrorState message="No pudimos cargar tus préstamos." onRetry={reload} />}
      {state === 'ready' && items.length === 0 && (
        <EmptyEnvelope title="¿Le prestaste a alguien?" description="Anota a quién, cuánto y para cuándo. Zentra lleva la cuenta de lo que te van pagando." action={{ label: 'Anotar préstamo', onPress: () => setOpen({ edit: true }) }} />
      )}
      {state === 'ready' && data && items.length > 0 && (
        <>
          <HeroEnvelope label="Te deben" amount={data.totalOwed}>
            <p className="text-[14px] font-medium">{data.openCount === 0 ? 'Todos te pagaron.' : data.openCount === 1 ? 'En 1 préstamo' : `En ${data.openCount} préstamos`}</p>
          </HeroEnvelope>
          <ul className="s1 divide mt-6 overflow-hidden">
            {items.map((l) => (
              <li key={l.id}>
                <button type="button" onClick={() => setOpen({ id: l.id, edit: false })} className="press flex min-h-[68px] w-full items-center gap-3 px-4 py-3 text-left">
                  <span className="min-w-0 flex-1"><span className="line-clamp-2 text-[15px] font-semibold text-text">{l.person}</span><span className="meta line-clamp-2">{[l.reason, `Prestado el ${short(l.lentOn)}`].filter(Boolean).join(' · ')}</span></span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="num text-[15px] font-bold text-text">{formatCop(l.owed || l.amount)}</span>
                    <span className={cn('pill', l.owed === 0 ? 'p-ok' : l.isOverdue ? 'p-danger' : 'p-mute')}>{l.owed === 0 ? 'Pagado' : l.isOverdue ? 'Se pasó la fecha' : l.dueDate ? `Para el ${short(l.dueDate).replace(/ de \d{4}$| \d{4}$/, '')}` : 'Sin fecha'}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <Sheet open={!!open} onClose={close} title={open?.edit ? item ? 'Editar préstamo' : 'Nuevo préstamo' : item?.person} snap="full">
        {open?.edit && <LoanForm loan={item} onDone={close} />}
        {item && open && !open.edit && <LoanDetail loan={item} onEdit={() => setOpen({ id: item.id, edit: true })} />}
      </Sheet>
    </section>
  )
}

function LoanDetail({ loan, onEdit }: { loan: Loan; onEdit: () => void }) {
  const [amount, setAmount] = useState(0)
  const [on, setOn] = useState(dayOf(new Date()))
  const add = useSubmit(async () => { await api.post(LOAN_PATHS.payments(loan.id), { amount, on }); setAmount(0) }, 'No pudimos guardar el pago.')
  const undo = useSubmit(async () => { await api.delete(LOAN_PATHS.payment(loan.id, loan.payments[0].id)) }, 'No pudimos quitar el pago.')
  const error = add.error ?? undo.error
  return (
    <div className="space-y-4 px-2 pb-2">
      <div>
        <p className="kick">{loan.owed ? 'Te debe' : 'Ya te pagó todo'}</p>
        <p className="display text-[36px] text-text">{formatCop(loan.owed || loan.amount)}</p>
        {loan.paid > 0 && loan.owed > 0 && <p className="text-[14px] text-muted">Te ha pagado {formatCop(loan.paid)} de {formatCop(loan.amount)}</p>}
        <div className="track mt-3" aria-hidden><b style={{ transform: `scaleX(${loan.paid / loan.amount})`, background: 'var(--accent)' }} /></div>
      </div>
      {loan.owed > 0 && (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void add.submit() }}>
          <MoneyField label="¿Cuánto te pagó?" value={amount} onValue={setAmount} />
          <Field label="¿Cuándo?" type="date" value={on} max={dayOf(new Date())} onChange={(e) => setOn(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setAmount(loan.owed)} className="cta2 press min-h-12 text-[15px]">Me pagó todo</button>
            <button type="submit" disabled={add.saving || amount <= 0 || !on} className="cta press min-h-12 text-[15px] disabled:opacity-50">Guardar pago</button>
          </div>
        </form>
      )}
      {error && <p role="alert" className="px-1 text-[13px] text-danger">{error}</p>}
      {loan.payments.length > 0 && (
        <div>
          <h3 className="h-sec">Pagos</h3>
          <ul className="s1 divide mt-2 overflow-hidden">{loan.payments.map((p) => <li key={p.id} className="flex min-h-12 items-center justify-between px-4 text-[15px]"><span className="text-muted">{short(p.on)}</span><span className="num font-bold text-text">{formatCop(p.amount)}</span></li>)}</ul>
          <ConfirmButton label="Quitar el último pago" confirmLabel="Toca otra vez para quitarlo" disabled={undo.saving} onConfirm={() => void undo.submit()} />
        </div>
      )}
      <button type="button" onClick={onEdit} className="press min-h-12 w-full text-[15px] font-semibold text-mint">Editar préstamo</button>
    </div>
  )
}

function LoanForm({ loan, onDone }: { loan?: Loan; onDone: () => void }) {
  const [person, setPerson] = useState(loan?.person ?? '')
  const [amount, setAmount] = useState(loan?.amount ?? 0)
  const [reason, setReason] = useState(loan?.reason ?? '')
  const [lentOn, setLentOn] = useState(loan?.lentOn ?? dayOf(new Date()))
  const [dueDate, setDueDate] = useState(loan?.dueDate ?? '')
  const save = useSubmit(async () => {
    const body = { person: person.trim(), amount, reason, lentOn, dueDate: dueDate || null }
    if (loan) await api.put(LOAN_PATHS.one(loan.id), body); else await api.post(LOAN_PATHS.all, body)
    onDone()
  }, 'No pudimos guardar el préstamo.')
  const remove = useSubmit(async () => { await api.delete(LOAN_PATHS.one(loan!.id)); onDone() }, 'No pudimos eliminarlo.')
  const error = save.error ?? remove.error
  return (
    <form className="space-y-3 px-2 pb-2" onSubmit={(e) => { e.preventDefault(); void save.submit() }}>
      <Field label="¿A quién le prestaste?" value={person} maxLength={80} onChange={(e) => setPerson(e.target.value)} />
      <MoneyField label="Monto" value={amount} onValue={setAmount} />
      <Field label="Motivo (opcional)" value={reason} maxLength={150} onChange={(e) => setReason(e.target.value)} />
      <Field label="¿Cuándo le prestaste?" type="date" value={lentOn} max={dayOf(new Date())} onChange={(e) => setLentOn(e.target.value)} />
      <Field label="¿Cuándo te paga? (opcional)" type="date" value={dueDate} min={lentOn} onChange={(e) => setDueDate(e.target.value)} />
      {error && <p role="alert" className="px-1 text-[13px] text-danger">{error}</p>}
      <button type="submit" disabled={save.saving || !person.trim() || amount <= 0 || !lentOn} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{save.saving ? 'Guardando…' : 'Guardar'}</button>
      {loan && <ConfirmButton label="Eliminar préstamo" disabled={remove.saving} onConfirm={() => void remove.submit()} />}
    </form>
  )
}
