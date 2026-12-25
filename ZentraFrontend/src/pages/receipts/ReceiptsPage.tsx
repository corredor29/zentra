import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BudgetHeader, MonthSelect, monthLabel, useMonth } from '@/features/budgets'
import { useReceiptReader } from '@/features/receipts'
import { TransactionDetailSheet, TransactionList, groupByDay, useTransactions, type Tx } from '@/features/transactions'
import { isNative } from '@/shared/lib/platform'
import { EmptyEnvelope, ErrorState, HeroEnvelope, TransactionsSkeleton, formatCop } from '@/shared/ui'

/** Expenses filed from a receipt: how much, to whom and why. */
export default function ReceiptsPage() {
  const navigate = useNavigate()
  const month = useMonth()
  const { state, txs, reload } = useTransactions(month.isCurrent ? undefined : month.selected?.id)
  const { read, reading } = useReceiptReader()
  const [selected, setSelected] = useState<Tx>()

  const receipts = useMemo(() => txs.filter((t) => t.source === 'receipt'), [txs])
  const groups = useMemo(() => groupByDay(receipts), [receipts])
  const people = useMemo(() => {
    const map = new Map<string, { name: string; total: number; count: number }>()
    for (const t of receipts) {
      const key = (t.merchant ?? '').toLowerCase(), p = map.get(key) ?? { name: t.merchant ?? '', total: 0, count: 0 }
      map.set(key, { ...p, total: p.total + t.amount, count: p.count + 1 })
    }
    return [...map.values()].sort((a, b) => b.total - a.total).slice(0, 5)
  }, [receipts])

  const upload = { label: reading ? 'Leyendo…' : 'Subir comprobante', onPress: () => { if (!reading) void read('pick') } }
  const byHand = { label: 'Escribirlo a mano', onPress: () => navigate('/receipts/new') }
  const main = isNative ? upload : byHand

  return (
    <section>
      <BudgetHeader title="Comprobantes" kick={receipts.length ? `${receipts.length} en ${month.selected ? monthLabel(month.selected, false).toLowerCase() : 'el mes'}` : undefined} backTo="/transactions" />
      {month.months.length > 1 && <div className="mb-3 flex"><MonthSelect months={month.months} selected={month.selected} onSelect={month.select} /></div>}
      {state === 'loading' ? <TransactionsSkeleton /> : state === 'error' ? <ErrorState message="No pudimos cargar tus comprobantes." onRetry={reload} /> : receipts.length === 0 ? (
        <EmptyEnvelope
          title="Sube tu primer comprobante" description="Zentra lee el monto, la persona, la fecha y la hora. Tú eliges el sobre. La foto no se guarda."
          action={main} secondary={isNative ? byHand : undefined}
        />
      ) : (
        <>
          <HeroEnvelope label="Enviado con comprobante" amount={receipts.reduce((sum, t) => sum + t.amount, 0)}>
            <p className="text-[14px] font-medium">Zentra guarda los datos, no la foto.</p>
          </HeroEnvelope>
          <button type="button" onClick={main.onPress} disabled={reading} className="cta press mt-4 h-14 w-full text-[16px] disabled:opacity-50">{main.label}</button>
          {isNative && <button type="button" onClick={byHand.onPress} className="press mt-1 min-h-11 w-full text-[14px] font-semibold text-mint">{byHand.label}</button>}

          <h2 className="h-sec mt-6 px-1">A quién le enviaste</h2>
          <ul className="s1 divide mt-2 overflow-hidden">
            {people.map((p) => (
              <li key={p.name.toLowerCase()} className="flex min-h-14 items-center justify-between gap-3 px-4 py-2.5">
                <span className="min-w-0"><span className="line-clamp-2 text-[15px] font-semibold text-text">{p.name}</span><span className="meta">{p.count} {p.count === 1 ? 'pago' : 'pagos'}</span></span>
                <span className="num shrink-0 text-[15px] font-bold text-text">{formatCop(p.total)}</span>
              </li>
            ))}
          </ul>
          <TransactionList groups={groups} onSelect={(id) => setSelected(receipts.find((t) => t.id === id))} />
        </>
      )}
      <TransactionDetailSheet tx={selected} onClose={() => setSelected(undefined)} />
    </section>
  )
}
