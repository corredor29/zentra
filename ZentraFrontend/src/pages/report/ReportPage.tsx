import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BudgetHeader, MonthSelect, monthLabel, useMonth } from '@/features/budgets'
import type { MonthReport } from '@/local/report'
import { BUDGET_PATHS } from '@/shared/api/paths'
import { useApi } from '@/shared/api/useApi'
import { saveFile } from '@/shared/lib/saveFile'
import { CategoryIconTile, EmptyEnvelope, ErrorState, HeroEnvelope, SkeletonBlock, categoryTone, formatCop } from '@/shared/ui'

/** "20.000 más" is easier to act on than a percentage of a small number. */
const change = (now: number, before: number, than = 'antes') => {
  const diff = Math.round(now - before)
  return diff === 0 ? `Igual que ${than}` : `${formatCop(Math.abs(diff))} ${diff > 0 ? 'más' : 'menos'} que ${than}`
}

export default function ReportPage() {
  const navigate = useNavigate()
  const month = useMonth()
  const { state, data: r, reload } = useApi<MonthReport>(month.selected && BUDGET_PATHS.report(month.selected.id))
  const [message, setMessage] = useState<{ ok: boolean; text: string }>()
  const [allPeople, setAllPeople] = useState(false)

  const download = async (kind: 'pdf' | 'xlsx') => {
    if (!r) return
    setMessage(undefined)
    try {
      const { reportToPdf, reportToXlsx } = await import('@/local/export')
      const name = `zentra-${r.year}-${String(r.month).padStart(2, '0')}.${kind}`
      const saved = await saveFile(name, kind === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', () => (kind === 'pdf' ? reportToPdf(r) : reportToXlsx(r)))
      if (saved) setMessage({ ok: true, text: 'Reporte guardado.' })
    } catch (e) { setMessage({ ok: false, text: e instanceof Error && e.message ? e.message : 'No pudimos guardar el reporte.' }) }
  }

  const max = Math.max(1, ...(r?.categories ?? []).map((c) => Math.max(c.spent, c.previousSpent)))
  const isEmpty = r && r.movements.length === 0
  const rows: [string, number][] = r ? [['Ingresos recibidos', r.receivedIncome], ['Cuotas de deuda', r.debtPaid], ['Ahorro para metas', r.saved]] : []
  const people = r?.people ?? []

  return (
    <section>
      <BudgetHeader title="Reporte del mes" backTo="/" kick={month.selected && monthLabel(month.selected)} />
      {month.months.length > 1 && <div className="mb-3 flex"><MonthSelect months={month.months} selected={month.selected} onSelect={month.select} /></div>}
      {state === 'loading' && <SkeletonBlock h={72} lines={5} />}
      {state === 'error' && <ErrorState message="No pudimos cargar el reporte." onRetry={reload} />}
      {state === 'ready' && isEmpty && <EmptyEnvelope title="Aún no hay gastos" description="Cuando registres el primero, aquí verás en qué se va tu plata." action={{ label: 'Registrar gasto', onPress: () => navigate('/transactions/new') }} />}
      {state === 'ready' && r && !isEmpty && (
        <>
          <HeroEnvelope label={r.isPartial ? 'Llevas gastado' : 'Gastaste'} amount={r.spent}>
            <p className="text-[14px] font-medium">{r.previousSpent === null ? 'El otro mes podrás compararlo con este.' : `${change(r.spent, r.previousSpent, 'el mes anterior')}${r.isPartial ? ' a esta misma fecha' : ''}`}</p>
          </HeroEnvelope>

          {r.categories.length > 0 && <h2 className="h-sec mt-7">En qué se fue</h2>}
          <ul className="s1 divide mt-3 overflow-hidden empty:hidden">
            {r.categories.map((c) => (
              <li key={c.categoryId} className="flex items-start gap-3 px-4 py-3.5">
                <CategoryIconTile iconName={c.iconName} colorHex={c.colorHex} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline justify-between gap-3"><span className="text-[15px] font-semibold text-text">{c.name}</span><span className="num shrink-0 text-[15px] font-bold text-text">{formatCop(c.spent)}</span></p>
                  <div className="track mt-2" aria-hidden><b style={{ transform: `scaleX(${c.spent / max})`, background: categoryTone(c.colorHex).bg }} /></div>
                  {r.previousSpent !== null && <p className="meta num mt-1.5">{c.previousSpent ? change(c.spent, c.previousSpent) : 'Sin gastos antes'}</p>}
                </div>
              </li>
            ))}
          </ul>

          {people.length > 0 && (
            <>
              <h2 className="h-sec mt-7">A quién le pagaste</h2>
              <ul className="s1 divide mt-3 overflow-hidden">
                {(allPeople ? people : people.slice(0, 5)).map((p) => (
                  <li key={p.name} className="flex min-h-14 items-center justify-between gap-3 px-4 py-2.5">
                    <span className="min-w-0"><span className="line-clamp-2 text-[15px] font-semibold text-text">{p.name}</span><span className="meta">{p.count} {p.count === 1 ? 'pago' : 'pagos'}</span></span>
                    <span className="num shrink-0 text-[15px] font-bold text-text">{formatCop(p.total)}</span>
                  </li>
                ))}
              </ul>
              {people.length > 5 && <button type="button" onClick={() => setAllPeople((v) => !v)} className="press min-h-11 w-full text-[14px] font-semibold text-mint">{allPeople ? 'Ver menos' : `Ver los ${people.length}`}</button>}
            </>
          )}

          <h2 className="h-sec mt-7">Aparte de tus gastos</h2>
          <dl className="s1 divide mt-3 overflow-hidden">
            {rows.map(([label, value]) => <div key={label} className="flex min-h-13 items-center justify-between gap-3 px-4 py-3"><dt className="text-[14px] text-muted">{label}</dt><dd className="num text-[15px] font-bold text-text">{formatCop(value)}</dd></div>)}
          </dl>

          <h2 className="h-sec mt-7">Llévatelo</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => void download('pdf')} className="cta2 press min-h-12 text-[15px]">Guardar PDF</button>
            <button type="button" onClick={() => void download('xlsx')} className="cta2 press min-h-12 text-[15px]">Guardar Excel</button>
          </div>
          {message && <p role={message.ok ? 'status' : 'alert'} className={`mt-3 text-[14px] ${message.ok ? 'text-mint' : 'text-danger'}`}>{message.text}</p>}
        </>
      )}
    </section>
  )
}
