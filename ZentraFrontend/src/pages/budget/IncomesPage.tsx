import { useEffect, useState } from 'react'
import { BudgetHeader, IncomeList, budgetsApi, type IncomeItem } from '@/features/budgets'
import { invalidate } from '@/shared/api/invalidation'
import { Sheet, formatCop } from '@/shared/ui'

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

export default function IncomesPage() {
  const [incomes, setIncomes] = useState<IncomeItem[]>()
  const [open, setOpen] = useState(false)
  const [source, setSource] = useState('')
  const [raw, setRaw] = useState('')
  const [saving, setSaving] = useState(false)
  const amount = Number(raw.replace(/\D/g, '')) || 0
  const total = (incomes ?? []).reduce((s, x) => s + x.amount, 0)

  useEffect(() => { void budgetsApi.getIncomes().then(setIncomes).catch(() => setIncomes([])) }, [])

  const [error, setError] = useState<string>()

  const save = async () => {
    setSaving(true); setError(undefined)
    try {
      const item = await budgetsApi.addIncome({ source: source.trim(), amount, date: new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date()), received: false })
      setIncomes((prev) => [...(prev ?? []), item])
      invalidate('budgets', 'dashboard')
      setOpen(false); setSource(''); setRaw('')
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'No se pudo guardar el ingreso. Intenta de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  const confirm = async (incomeId: string) => {
    setError(undefined)
    try {
      await budgetsApi.confirmIncome(incomeId)
      setIncomes((prev) => prev?.map((x) => (x.id === incomeId ? { ...x, received: true } : x)))
      invalidate('budgets', 'dashboard')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No pudimos confirmar el ingreso.')
    }
  }

  return (
    <section className="pb-40">
      <BudgetHeader kick="Presupuesto" title="Ingresos" backTo="/budget" />
      <section className="s1 edge p-5 in">
        <p className="kick">Ingresos esperados</p>
        <p className="display mt-2 text-[52px] text-text"><span className="text-[24px] text-muted">$ </span>{nf.format(total)}</p>
      </section>
      <IncomeList className="mt-4" incomes={incomes ?? []} loading={!incomes} onAdd={() => setOpen(true)} onConfirm={confirm} />
      {error && !open && <p role="alert" className="mt-3 px-1 text-[13px] text-danger">{error}</p>}
      <Sheet open={open} onClose={() => setOpen(false)} title="Agregar ingreso" className="sheet bg-s2">
        <div className="space-y-2 px-3 pb-2">
          <label className="field block px-4 py-3"><span className="kick">Fuente</span>
            <input className="text-[15px]" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Salario, freelance…" />
          </label>
          <label className="field block px-4 py-3"><span className="kick">Monto</span>
            <span className="flex items-baseline gap-1"><span className="text-muted">$</span>
              <input className="num text-[28px] font-semibold tracking-[-0.03em]" inputMode="numeric" value={amount ? formatCop(amount).replace(/^\$\s?/, '') : ''} onChange={(e) => setRaw(e.target.value)} placeholder="0" />
            </span>
          </label>
          {error && <p role="alert" className="px-1 text-[13px] text-red-400">{error}</p>}
          <button type="button" disabled={saving || !source.trim() || amount <= 0} onClick={save} className="cta press mt-3 h-14 w-full text-[16px] disabled:opacity-50">
            {saving ? 'Guardando…' : 'Guardar ingreso'}
          </button>
        </div>
      </Sheet>
    </section>
  )
}
