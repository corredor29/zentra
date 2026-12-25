import { LuChevronDown } from '@/shared/ui'
import type { MonthOption } from '../hooks/useMonth'

export const monthLabel = ({ year, month }: { year: number; month: number }, withYear = true) => {
  const m = new Intl.DateTimeFormat('es-CO', { month: 'long' }).format(new Date(year, month - 1, 1))
  return `${m.charAt(0).toUpperCase()}${m.slice(1)}${withYear ? ` ${year}` : ''}`
}

/** Hidden while there is only one month to see. */
export function MonthSelect({ months, selected, onSelect }: { months: MonthOption[]; selected?: MonthOption; onSelect: (id: string) => void }) {
  if (!selected || months.length < 2) return null
  return (
    <label className="chip-filter relative">
      <span className="sr-only">Mes</span>
      <span aria-hidden className="text-text">{monthLabel(selected)}</span>
      <LuChevronDown className="size-4" />
      <select value={selected.id} onChange={(e) => onSelect(e.target.value)} className="absolute inset-0 size-full opacity-0">
        {months.map((m) => <option key={m.id} value={m.id}>{monthLabel(m)}</option>)}
      </select>
    </label>
  )
}
