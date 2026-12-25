import { useState } from 'react'
import { Field, MoneyField, SelectField, useSubmit } from '@/shared/ui'
import { catalogsApi } from '../api/catalogsApi'
import type { AccountType, CatalogsAccount, Institution } from '../types'
import { FormFooter } from './FormFooter'

export function AccountForm({ account, accountTypes, institutions, onDone }: { account?: CatalogsAccount; accountTypes: AccountType[]; institutions: Institution[]; onDone: () => void }) {
  const [name, setName] = useState(account?.name ?? '')
  const [accountTypeId, setAccountTypeId] = useState(accountTypes.find((t) => t.code === account?.accountTypeCode)?.id ?? '')
  const [institutionId, setInstitutionId] = useState(account?.institutionId ?? '')
  const balance = Math.round(account?.currentBalance ?? 0)
  const [typed, setTyped] = useState<number>()
  const save = useSubmit(async () => {
    // An untouched balance goes back as it was: it can be negative, and the field only shows digits
    const body = { name: name.trim(), accountTypeId, institutionId, initialBalance: typed ?? account?.currentBalance ?? 0 }
    if (account) await catalogsApi.updateAccount(account.id, body); else await catalogsApi.createAccount(body)
    onDone()
  }, 'No pudimos guardar la cuenta.')

  return (
    <form onSubmit={(e) => { e.preventDefault(); void save.submit() }} className="space-y-4 px-2 pb-2">
      <SelectField label="Banco o billetera" placeholder="Elige uno" options={institutions} value={institutionId}
        onChange={(e) => { setInstitutionId(e.target.value); if (!name) setName(institutions.find((i) => i.id === e.target.value)?.name ?? '') }} />
      <SelectField label="Tipo de cuenta" placeholder="Elige uno" options={accountTypes} value={accountTypeId} onChange={(e) => setAccountTypeId(e.target.value)} />
      <Field label="Nombre" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
      <MoneyField label="Saldo actual" value={typed ?? Math.max(0, balance)} onValue={setTyped} hint={balance < 0 && typed === undefined ? 'Tus gastos registrados superan el saldo. Escribe cuánto tienes hoy.' : undefined} />
      <p className="px-1 text-[12px] text-muted">Con una sola cuenta por banco, los pagos capturados de comercios conocidos se registran solos.</p>
      <FormFooter save={save} ready={!!name.trim() && !!accountTypeId && !!institutionId} label={account ? 'Guardar cambios' : 'Crear cuenta'} removeLabel="Eliminar cuenta"
        onRemove={account && (async () => { await catalogsApi.removeAccount(account.id); onDone() })} />
    </form>
  )
}
