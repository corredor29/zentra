import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react'
import { cn } from './cn'
import { formatCop } from './Money'

const box = 'field block px-4 py-3'

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> { label: string; hint?: string }

export function Field({ label, hint, className, ...input }: FieldProps) {
  return (
    <label className={box}><span className="kick">{label}</span>
      <input {...input} className={cn('w-full text-[15px]', className)} />
      {hint && <span className="text-[12px] text-muted">{hint}</span>}
    </label>
  )
}

/** Whole pesos: shows "$ 120.000", reports the number. */
export function MoneyField({ value, onValue, ...props }: { label: string; hint?: string; value: number; onValue: (value: number) => void }) {
  return (
    <Field {...props} inputMode="numeric" placeholder="$ 0" className="num text-[20px] font-semibold"
      value={value ? formatCop(value) : ''} onChange={(e) => onValue(Number(e.target.value.replace(/\D/g, '')) || 0)} />
  )
}

export interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> { label: string; options: { id: string; name: string }[]; placeholder?: string }

export function SelectField({ label, options, placeholder, ...select }: SelectFieldProps) {
  return (
    <label className={box}><span className="kick">{label}</span>
      <select {...select} className="w-full bg-transparent text-[15px] text-text outline-none">
        {placeholder && <option value="" className="bg-s2">{placeholder}</option>}
        {options.map((o) => <option key={o.id} value={o.id} className="bg-s2">{o.name}</option>)}
      </select>
    </label>
  )
}
