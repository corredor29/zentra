import { useState } from 'react'
import { Field, MoneyField, SelectField, Sheet, useSubmit } from '@/shared/ui'
import type { CreateAccountInput } from '../types'

export interface NewAccountSheetProps {
  open: boolean
  accountTypes: { id: string; name: string }[]
  institutions: { id: string; name: string }[]
  onCreate: (input: CreateAccountInput) => Promise<void>
  onClose: () => void
}

export function NewAccountSheet({ open, onClose, ...form }: NewAccountSheetProps) {
  return <Sheet open={open} onClose={onClose} title="Nueva cuenta" snap="full"><NewAccountForm {...form} onDone={onClose} /></Sheet>
}

function NewAccountForm({ accountTypes, institutions, onCreate, onDone }: Omit<NewAccountSheetProps, 'open' | 'onClose'> & { onDone: () => void }) {
  const [name, setName] = useState('')
  const [accountTypeId, setAccountTypeId] = useState('')
  const [institutionId, setInstitutionId] = useState('')
  const [initialBalance, setInitialBalance] = useState(0)
  const ready = !!name.trim() && !!accountTypeId && !!institutionId
  const { saving, error, submit } = useSubmit(async () => {
    await onCreate({ name: name.trim(), accountTypeId, institutionId, initialBalance })
    onDone()
  }, 'No pudimos crear la cuenta.')

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ready) void submit() }} className="space-y-4 px-2 pb-2">
      <SelectField label="Banco o billetera" placeholder="Elige uno" options={institutions} value={institutionId}
        onChange={(e) => { setInstitutionId(e.target.value); if (!name) setName(institutions.find((i) => i.id === e.target.value)?.name ?? '') }} />
      <SelectField label="Tipo de cuenta" placeholder="Elige uno" options={accountTypes} value={accountTypeId} onChange={(e) => setAccountTypeId(e.target.value)} />
      <Field label="Nombre" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
      <MoneyField label="Saldo actual" value={initialBalance} onValue={setInitialBalance} />
      <p className="px-1 text-[12px] text-muted">Con una sola cuenta por banco, los pagos capturados de comercios conocidos se registran solos.</p>
      {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
      <button type="submit" disabled={!ready || saving} className="cta press h-14 w-full text-[16px] disabled:opacity-50">{saving ? 'Guardando…' : 'Crear cuenta'}</button>
    </form>
  )
}
