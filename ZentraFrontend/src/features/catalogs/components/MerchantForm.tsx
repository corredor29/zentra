import { useState } from 'react'
import { SelectField, useSubmit } from '@/shared/ui'
import { catalogsApi } from '../api/catalogsApi'
import type { CategoryGroup, Merchant } from '../types'
import { FormFooter } from './FormFooter'

export function MerchantForm({ merchant, groups, onDone }: { merchant: Merchant; groups: CategoryGroup[]; onDone: () => void }) {
  const [categoryId, setCategoryId] = useState(merchant.defaultCategoryId ?? '')
  const save = useSubmit(async () => { await catalogsApi.updateMerchant(merchant.id, categoryId || undefined); onDone() }, 'No pudimos guardar el comercio.')
  return (
    <form onSubmit={(e) => { e.preventDefault(); void save.submit() }} className="space-y-4 px-2 pb-2">
      <SelectField label="Sobre de sus pagos" placeholder="Preguntar cada vez" options={groups.flatMap((g) => g.categories)} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} />
      <p className="px-1 text-[13px] text-muted">Los próximos pagos capturados en {merchant.name} se guardan en ese sobre.</p>
      <FormFooter save={save} ready label="Guardar cambios" removeLabel="Olvidar comercio" onRemove={async () => { await catalogsApi.removeMerchant(merchant.id); onDone() }} />
    </form>
  )
}
