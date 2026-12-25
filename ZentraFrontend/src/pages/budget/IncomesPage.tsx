import { useCallback, useEffect, useState } from 'react'
import { BudgetHeader, IncomeList, budgetsApi, type IncomeItem } from '@/features/budgets'
import { dayOf } from '@/local/core'
import { useInvalidation } from '@/shared/api/invalidation'
import { ConfirmButton, Field, HeroEnvelope, MoneyField, SelectField, Sheet, formatCop, useSubmit } from '@/shared/ui'

const DAYS = Array.from({ length: 31 }, (_, k) => ({ id: String(k + 1), name: `Día ${k + 1}` }))

export default function IncomesPage() {
  const [incomes, setIncomes] = useState<IncomeItem[]>()
  const [editing, setEditing] = useState<IncomeItem | 'new'>()
  const [error, setError] = useState<string>()

  const load = useCallback(() => { void budgetsApi.getIncomes().then(setIncomes).catch(() => setIncomes([])) }, [])
  useEffect(load, [load])
  useInvalidation(['budgets'], load)

  const confirm = (id: string) => { setError(undefined); void budgetsApi.confirmIncome(id).catch((e: unknown) => setError(e instanceof Error ? e.message : 'No pudimos confirmar el ingreso.')) }
  const total = (incomes ?? []).reduce((s, x) => s + x.amount, 0)

  return (
    <section>
      <BudgetHeader kick="Presupuesto" title="Ingresos" backTo="/budget" />
      <HeroEnvelope label="Esperas recibir este mes" amount={total}>
        <p className="text-[14px] font-medium">Ya recibiste <b className="num">{formatCop((incomes ?? []).reduce((sum, x) => sum + (x.received ? x.amount : 0), 0))}</b></p>
      </HeroEnvelope>
      <IncomeList className="mt-6" incomes={incomes ?? []} loading={!incomes} onAdd={() => setEditing('new')} onEdit={setEditing} onConfirm={confirm} />
      {error && <p role="alert" className="mt-3 px-1 text-[13px] text-danger">{error}</p>}
      <Sheet open={!!editing} onClose={() => setEditing(undefined)} title={editing === 'new' ? 'Agregar ingreso' : 'Editar ingreso'} snap="full">
        {editing && <IncomeForm key={editing === 'new' ? 'new' : editing.id} income={editing === 'new' ? undefined : editing} onDone={() => setEditing(undefined)} />}
      </Sheet>
    </section>
  )
}

function IncomeForm({ income, onDone }: { income?: IncomeItem; onDone: () => void }) {
  const [source, setSource] = useState(income?.source ?? '')
  const [amount, setAmount] = useState(income?.amount ?? 0)
  const [day, setDay] = useState(String(income?.day ?? Number(dayOf(new Date()).slice(8))))
  const save = useSubmit(async () => {
    const input = { source: source.trim(), amount, day: Number(day) }
    if (income) await budgetsApi.updateIncome(income.id, input); else await budgetsApi.addIncome({ ...input, received: false })
    onDone()
  }, 'No se pudo guardar el ingreso.')
  const remove = useSubmit(async () => { await budgetsApi.removeIncome(income!.id); onDone() }, 'No pudimos eliminar el ingreso.')
  const error = save.error ?? remove.error
  return (
    <form className="space-y-3 px-2 pb-2" onSubmit={(e) => { e.preventDefault(); void save.submit() }}>
      <Field label="Fuente" value={source} maxLength={100} onChange={(e) => setSource(e.target.value)} placeholder="Salario, freelance…" />
      <MoneyField label="Monto" value={amount} onValue={setAmount} />
      <SelectField label="¿Qué día lo recibes?" options={DAYS} value={day} onChange={(e) => setDay(e.target.value)} />
      {error && <p role="alert" className="px-1 text-[13px] text-danger">{error}</p>}
      <button type="submit" disabled={save.saving || !source.trim() || amount <= 0} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{save.saving ? 'Guardando…' : 'Guardar ingreso'}</button>
      {income && <ConfirmButton label="Eliminar ingreso" disabled={remove.saving} onConfirm={() => void remove.submit()} />}
    </form>
  )
}
