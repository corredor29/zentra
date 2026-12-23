import { useState } from 'react'
import { Field, MoneyField, SelectField, Sheet, cn, useSubmit } from '@/shared/ui'
import type { CreateActivityInput, DayColumnPlannerResponse } from '../types'

export interface NewActivitySheetProps {
  open: boolean
  weekMondayDate: string
  days: DayColumnPlannerResponse[]
  categories: { id: string; name: string }[]
  onCreate: (input: CreateActivityInput) => Promise<void>
  onClose: () => void
}

const DURATIONS = [15, 30, 60, 90, 120, 180]
const chip = (selected: boolean) => cn('press tap min-h-11 rounded-[14px] px-3 text-[14px] font-semibold', selected ? 'bg-mint text-mintink' : 'bg-s2 text-text')

export function NewActivitySheet({ open, onClose, ...form }: NewActivitySheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Nueva actividad" snap="full">
      <NewActivityForm {...form} onDone={onClose} />
    </Sheet>
  )
}

/** Separate component: closing the sheet unmounts it, so every opening starts empty. */
function NewActivityForm({ weekMondayDate, days, categories, onCreate, onDone }: Omit<NewActivitySheetProps, 'open' | 'onClose'> & { onDone: () => void }) {
  const [title, setTitle] = useState('')
  const [minutes, setMinutes] = useState(30)
  const [dayOfWeek, setDayOfWeek] = useState<number>()
  const [cost, setCost] = useState(0)
  const [categoryId, setCategoryId] = useState('')
  const { saving, error, submit } = useSubmit(async () => {
    await onCreate({
      title: title.trim(),
      estimatedDurationMinutes: minutes,
      ...(dayOfWeek ? { weekMondayDate, dayOfWeek } : {}),
      ...(cost > 0 ? { reservedAmount: cost, budgetCategoryId: categoryId } : {}),
    })
    onDone()
  }, 'No pudimos crear la actividad.')
  const ready = !!title.trim() && (cost === 0 || !!categoryId) && !saving

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ready) void submit() }} className="space-y-4 px-2 pb-2">
      <Field label="¿Qué vas a hacer?" value={title} maxLength={180} onChange={(e) => setTitle(e.target.value)} placeholder="Mercado, estudiar, pagar la luz…" />
      <fieldset>
        <legend className="kick mb-2">Duración</legend>
        <div className="flex flex-wrap gap-2">
          {DURATIONS.map((m) => <button key={m} type="button" aria-pressed={m === minutes} onClick={() => setMinutes(m)} className={cn('num', chip(m === minutes))}>{m} min</button>)}
        </div>
      </fieldset>
      <fieldset>
        <legend className="kick mb-2">Día</legend>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!dayOfWeek} onClick={() => setDayOfWeek(undefined)} className={chip(!dayOfWeek)}>Sin fecha</button>
          {days.map((d) => (
            <button key={d.date} type="button" aria-pressed={d.dayOfWeek === dayOfWeek} onClick={() => setDayOfWeek(d.dayOfWeek)} className={chip(d.dayOfWeek === dayOfWeek)}>
              {d.dayName.slice(0, 3)} <span className="num">{Number(d.date.slice(8))}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <MoneyField label="Costo (opcional)" hint="Se reserva de tu tope mientras esté en la semana en curso." value={cost} onValue={setCost} />
      {cost > 0 && <SelectField label="Categoría del gasto" placeholder="Elige una" options={categories} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} />}
      {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
      <button type="submit" disabled={!ready} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{saving ? 'Guardando…' : 'Crear actividad'}</button>
    </form>
  )
}
