import { useEffect, useState } from 'react'
import { ensureDefaultAccountId } from '@/shared/api/accounts'
import { Field, MoneyField, SelectField, Sheet, cn, useSubmit } from '@/shared/ui'
import { debtsApi } from '../api/debtsApi'
import type { DebtTypeResponse } from '../types'

type Kind = 'debt' | 'goal'
interface FormProps { onDone: () => void }

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date())

export interface NewDebtOrGoalSheetProps { open: boolean; onCreated: () => void; onClose: () => void }

export function NewDebtOrGoalSheet({ open, onCreated, onClose }: NewDebtOrGoalSheetProps) {
  const [kind, setKind] = useState<Kind>('debt')
  const done = () => { onCreated(); onClose() }
  const tab = (k: Kind, label: string) => (
    <button type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)}
      className={cn('press min-h-11 flex-1 rounded-full text-[14px] font-medium', kind === k ? 'bg-mint text-mintink' : 'text-muted')}>{label}</button>
  )
  return (
    <Sheet open={open} onClose={onClose} title={kind === 'debt' ? 'Nueva deuda' : 'Nueva meta'} snap="full">
      <div className="px-2 pb-2">
        <div role="tablist" aria-label="Tipo" className="s1 mb-4 flex gap-1 rounded-full p-1">{tab('debt', 'Deuda')}{tab('goal', 'Meta de ahorro')}</div>
        {kind === 'debt' ? <DebtForm onDone={done} /> : <GoalForm onDone={done} />}
      </div>
    </Sheet>
  )
}

function DebtForm({ onDone }: FormProps) {
  const [types, setTypes] = useState<DebtTypeResponse[]>([])
  const [debtTypeId, setDebtTypeId] = useState('')
  const [creditorName, setCreditorName] = useState('')
  const [principalAmount, setPrincipal] = useState(0)
  const [rate, setRate] = useState('')
  const [count, setCount] = useState('')
  const [firstDue, setFirstDue] = useState(today)
  const interestRateMonthly = Number(rate.replace(',', '.')) || 0
  const totalInstallments = Number(count) || 0
  const ready = !!debtTypeId && !!creditorName.trim() && principalAmount > 0 && totalInstallments >= 1 && !!firstDue

  useEffect(() => {
    // Credit cards also need limit, cutoff and due day: they have no form yet.
    void debtsApi.listDebtTypes().then((all) => {
      const loans = all.filter((t) => t.code !== 'CREDIT_CARD')
      setTypes(loans); setDebtTypeId(loans[0]?.id ?? '')
    }).catch(() => undefined)
  }, [])

  const { saving, error, submit } = useSubmit(async () => {
    await debtsApi.createDebt({ debtTypeId, creditorName: creditorName.trim(), principalAmount, interestRateMonthly, totalInstallments, firstInstallmentDueDate: firstDue })
    onDone()
  }, 'No pudimos crear la deuda.')

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ready) void submit() }} className="space-y-4">
      <SelectField label="Tipo" options={types} value={debtTypeId} onChange={(e) => setDebtTypeId(e.target.value)} />
      <Field label="¿A quién le debes?" value={creditorName} maxLength={120} onChange={(e) => setCreditorName(e.target.value)} placeholder="Banco, familiar…" />
      <MoneyField label="Monto" value={principalAmount} onValue={setPrincipal} />
      <div className="grid grid-cols-2 gap-2">
        <Field label="Interés mensual %" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value.replace(/[^\d.,]/g, ''))} placeholder="0" />
        <Field label="Cuotas" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value.replace(/\D/g, ''))} placeholder="12" />
      </div>
      <Field label="Primera cuota" type="date" value={firstDue} onChange={(e) => setFirstDue(e.target.value)} />
      {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
      <button type="submit" disabled={!ready || saving} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{saving ? 'Guardando…' : 'Crear deuda'}</button>
    </form>
  )
}

function GoalForm({ onDone }: FormProps) {
  const [itemName, setItemName] = useState('')
  const [totalTargetCost, setCost] = useState(0)
  const [desiredPurchaseDate, setDate] = useState('')
  const ready = !!itemName.trim() && totalTargetCost > 0 && !!desiredPurchaseDate
  const { saving, error, submit } = useSubmit(async () => {
    await debtsApi.createGoal({ holdingAccountId: await ensureDefaultAccountId(), itemName: itemName.trim(), totalTargetCost, desiredPurchaseDate })
    onDone()
  }, 'No pudimos crear la meta.')

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ready) void submit() }} className="space-y-4">
      <Field label="¿Qué quieres comprar?" value={itemName} maxLength={150} onChange={(e) => setItemName(e.target.value)} placeholder="Moto, viaje, computador…" />
      <MoneyField label="Costo total" hint="Se aparta una parte cada mes hasta la fecha." value={totalTargetCost} onValue={setCost} />
      <Field label="¿Para cuándo?" type="date" min={today()} value={desiredPurchaseDate} onChange={(e) => setDate(e.target.value)} />
      {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
      <button type="submit" disabled={!ready || saving} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{saving ? 'Guardando…' : 'Crear meta'}</button>
    </form>
  )
}
