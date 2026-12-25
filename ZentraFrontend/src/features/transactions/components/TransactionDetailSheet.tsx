import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConfirmButton, Sheet, formatCop, useSubmit } from '@/shared/ui'
import { transactionsApi } from '../api/transactionsApi'
import type { Tx } from '../types'

const when = (iso: string, options: Intl.DateTimeFormatOptions) => {
  const text = new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', ...options }).format(new Date(iso))
  return text.charAt(0).toUpperCase() + text.slice(1)
}
const LINK_NOTE: Record<NonNullable<Tx['linkedTo']>, string> = {
  installment: 'Pagó una cuota de deuda. Si lo eliminas, la cuota vuelve a quedar pendiente.',
  goal: 'Es un ahorro para una meta. Si lo eliminas, se descuenta de lo ahorrado.',
  fixed: 'Pagó un gasto fijo. Si lo eliminas, el gasto vuelve a quedar pendiente.',
}

/** Everything saved about a movement, with the ways to correct it. */
export function TransactionDetailSheet({ tx, onClose }: { tx?: Tx; onClose: () => void }) {
  const navigate = useNavigate()
  const [shown, setShown] = useState(tx)
  // Keeps the content while the sheet slides away
  useEffect(() => { if (tx) setShown(tx) }, [tx])
  const { saving, error, submit } = useSubmit(async () => { await transactionsApi.remove(shown!.id); onClose() }, 'No pudimos eliminar el gasto.')
  if (!shown) return null

  const isReceipt = shown.source === 'receipt'
  const facts: [string, string | undefined][] = [
    [isReceipt ? 'Enviado a' : 'Descripción', shown.merchant],
    ['Motivo', shown.note ?? (isReceipt ? 'Sin motivo' : undefined)],
    ['Fecha', when(shown.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })],
    ['Hora', when(shown.date, { hour: 'numeric', minute: '2-digit' })],
    ['Sobre', shown.category?.name],
    ['Cuenta', shown.account?.name],
  ]
  return (
    <Sheet open={!!tx} onClose={onClose} title={isReceipt ? 'Comprobante' : 'Movimiento'}>
      <div className="px-2 pb-1">
        <p className="display text-[36px] text-text">{formatCop(Math.abs(shown.amount))}</p>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
          {facts.map(([label, value], k) => value && (
            <div key={label} className={k < 2 ? 'col-span-2' : undefined}><dt className="kick">{label}</dt><dd className="break-words text-[16px] font-semibold text-text">{value}</dd></div>
          ))}
        </dl>
        {shown.linkedTo && <p className="mt-4 text-[14px] text-muted">{LINK_NOTE[shown.linkedTo]}</p>}
        {error && <p role="alert" className="mt-3 text-[14px] text-danger">{error}</p>}
        <button type="button" onClick={() => navigate(`/transactions/${shown.id}/edit`)} className="cta press mt-5 h-14 w-full text-[16px]">Editar</button>
        <ConfirmButton key={shown.id} className="mt-1" label="Eliminar gasto" confirmLabel="Toca otra vez para eliminarlo" disabled={saving} onConfirm={() => void submit()} />
      </div>
    </Sheet>
  )
}
