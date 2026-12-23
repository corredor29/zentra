import { useState, type CSSProperties } from 'react'
import { BudgetHeader } from '@/features/budgets'
import { CatalogRow, NewAccountSheet, catalogsApi, useCatalogs, type AccountKind } from '@/features/catalogs'
import { CategoryIcon, EmptyState, ErrorState, LuPlus, SkeletonBlock, cn } from '@/shared/ui'

const i = (n: number) => ({ ['--i' as string]: n }) as CSSProperties
type Tab = 'accounts' | 'categories' | 'merchants'
const TABS: { id: Tab; label: string }[] = [{ id: 'accounts', label: 'Cuentas' }, { id: 'categories', label: 'Categorías' }, { id: 'merchants', label: 'Comercios' }]
const KIND_LABEL: Record<AccountKind, string> = { CASH: 'Efectivo', DEBIT: 'Débito', CREDIT_CARD: 'Crédito', WALLET: 'Billetera' }

export default function CatalogsPage() {
  const { state, data, reload } = useCatalogs()
  const [tab, setTab] = useState<Tab>('accounts')
  const [note, setNote] = useState<string>()
  const [creating, setCreating] = useState(false)
  // TODO: detail/edit sheets not designed — rows only show a soft note.
  const soon = (what: string) => setNote(`Detalle de ${what} próximamente.`)
  const typeLabel = (kind: AccountKind, code?: string) => data?.accountTypes.find((t) => t.code === code)?.name ?? KIND_LABEL[kind]
  const categoryCount = data?.groups.reduce((a, g) => a + g.categories.length, 0) ?? 0
  const kick = data ? `${data.accounts.length} cuentas · ${categoryCount} categorías · ${data.merchants.length} comercios` : 'Configuración'

  return (
    <section className="pb-40">
      <BudgetHeader kick={kick} title="Catálogos" action={tab === 'accounts' && data ? (
        <button type="button" className="press tap grid size-11 place-items-center rounded-full s2" aria-label="Nueva cuenta" onClick={() => setCreating(true)}><LuPlus className="size-5" /></button>
      ) : undefined} />
      <div role="tablist" aria-label="Catálogos" className="s1 flex gap-1 rounded-full p-1">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => { setTab(t.id); setNote(undefined) }}
            className={cn('press min-h-11 flex-1 rounded-full text-[13px] font-medium', tab === t.id ? 's2 text-text' : 'text-muted')}>{t.label}</button>
        ))}
      </div>
      {note && <p className="mt-3 text-[13px] text-muted" role="status">{note}</p>}
      {state === 'loading' && <div className="mt-6 space-y-3"><SkeletonBlock h={56 * 4} /><SkeletonBlock h={56 * 3} /></div>}
      {state === 'error' && <div className="mt-6"><ErrorState message="No pudimos cargar los catálogos." onRetry={reload} /></div>}
      {state === 'ready' && data && (
        <div className="mt-6">
          {tab === 'accounts' && (data.accounts.length ? (
            <section className="in" style={i(1)}>
              <p className="kick">01 · Cuentas</p>
              <ul className="s1 divide mt-2 overflow-hidden">
                {data.accounts.map((a) => <CatalogRow key={a.id} title={a.name} meta={[typeLabel(a.kind, a.accountTypeCode), a.institutionName].filter(Boolean).join(' · ')} trailing={KIND_LABEL[a.kind]} onPress={() => soon(a.name)} />)}
              </ul>
            </section>
          ) : <EmptyState title="Sin cuentas" description="Agrega tu Nequi, tu banco o tu efectivo con el botón +." />)}
          {tab === 'categories' && (categoryCount ? (
            <div className="space-y-6">
              {data.groups.filter((g) => g.categories.length).map((g, k) => (
                <section key={g.id} className="in" style={i(1 + k)}>
                  <p className="kick">{String(k + 1).padStart(2, '0')} · {g.name}</p>
                  <ul className="s1 divide mt-2 overflow-hidden">
                    {g.categories.map((c) => <CatalogRow key={c.id} leading={<span style={c.colorHex ? { color: c.colorHex } : undefined}><CategoryIcon name={c.iconName} className="size-4" /></span>} title={c.name} onPress={() => soon(c.name)} />)}
                  </ul>
                </section>
              ))}
            </div>
          ) : <EmptyState title="Sin categorías" description="Las categorías de tus grupos aparecerán aquí." />)}
          {tab === 'merchants' && (data.merchants.length ? (
            <section className="in" style={i(1)}>
              <p className="kick">01 · Comercios</p>
              <ul className="s1 divide mt-2 overflow-hidden">
                {data.merchants.map((m) => <CatalogRow key={m.id} title={m.name} meta={[m.defaultCategoryName, m.institutionName].filter(Boolean).join(' · ') || undefined} onPress={() => soon(m.name)} />)}
              </ul>
            </section>
          ) : <EmptyState title="Sin comercios" description="Los comercios que uses aparecerán aquí." />)}
        </div>
      )}
      {data && (
        <NewAccountSheet
          open={creating} accountTypes={data.accountTypes} institutions={data.institutions}
          onCreate={async (input) => { await catalogsApi.createAccount(input); await reload() }}
          onClose={() => setCreating(false)}
        />
      )}
    </section>
  )
}
