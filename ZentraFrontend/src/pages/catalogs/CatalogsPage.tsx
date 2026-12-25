import { useState, type CSSProperties } from 'react'
import { BudgetHeader } from '@/features/budgets'
import { AccountForm, CatalogRow, CategoryForm, MerchantForm, useCatalogs, type AccountKind, type CatalogsAccount, type CatalogsCategory, type Merchant } from '@/features/catalogs'
import { CategoryIconTile, EmptyState, ErrorState, LuPlus, Sheet, SkeletonBlock, cn } from '@/shared/ui'

const i = (n: number) => ({ ['--i' as string]: n }) as CSSProperties
type Editing = { kind: 'account'; item?: CatalogsAccount } | { kind: 'category'; item?: CatalogsCategory } | { kind: 'merchant'; item: Merchant }
const sheetTitle = (e: Editing) => (e.kind === 'account' ? e.item ? 'Editar cuenta' : 'Nueva cuenta' : e.kind === 'category' ? e.item ? 'Editar categoría' : 'Nueva categoría' : e.item.name)
type Tab = 'accounts' | 'categories' | 'merchants'
const TABS: { id: Tab; label: string }[] = [{ id: 'accounts', label: 'Cuentas' }, { id: 'categories', label: 'Categorías' }, { id: 'merchants', label: 'Comercios' }]
const KIND_LABEL: Record<AccountKind, string> = { CASH: 'Efectivo', DEBIT: 'Débito', CREDIT_CARD: 'Crédito', WALLET: 'Billetera' }

export default function CatalogsPage() {
  const { state, data, reload } = useCatalogs()
  const [tab, setTab] = useState<Tab>('accounts')
  const [editing, setEditing] = useState<Editing>()
  const done = () => { setEditing(undefined); void reload() }
  const typeLabel = (kind: AccountKind, code?: string) => data?.accountTypes.find((t) => t.code === code)?.name ?? KIND_LABEL[kind]
  const categoryCount = data?.groups.reduce((a, g) => a + g.categories.length, 0) ?? 0
  const kick = data ? `${data.accounts.length} cuentas · ${categoryCount} categorías · ${data.merchants.length} comercios` : 'Configuración'

  return (
    <section>
      <BudgetHeader kick={kick} title="Catálogos" backTo="/settings" action={tab !== 'merchants' && data ? (
        <button type="button" className="iconbtn press" aria-label={tab === 'accounts' ? 'Nueva cuenta' : 'Nueva categoría'} onClick={() => setEditing({ kind: tab === 'accounts' ? 'account' : 'category' })}><LuPlus className="size-5" /></button>
      ) : undefined} />
      <div role="tablist" aria-label="Catálogos" className="s1 flex gap-1 p-1">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={cn('press min-h-11 flex-1 rounded-[12px] text-[14px] font-semibold', tab === t.id ? 'bg-mint text-mintink' : 'text-muted')}>{t.label}</button>
        ))}
      </div>
      {state === 'loading' && <div className="mt-6 space-y-3"><SkeletonBlock h={56 * 4} /><SkeletonBlock h={56 * 3} /></div>}
      {state === 'error' && <div className="mt-6"><ErrorState message="No pudimos cargar los catálogos." onRetry={reload} /></div>}
      {state === 'ready' && data && (
        <div className="mt-5">
          {tab === 'accounts' && (data.accounts.length ? (
            <section className="in" style={i(1)}>
              <ul className="s1 divide mt-2 overflow-hidden">
                {data.accounts.map((a) => <CatalogRow key={a.id} title={a.name} meta={[typeLabel(a.kind, a.accountTypeCode), a.institutionName].filter(Boolean).join(' · ')} trailing={KIND_LABEL[a.kind]} onPress={() => setEditing({ kind: 'account', item: a })} />)}
              </ul>
            </section>
          ) : <EmptyState title="Sin cuentas" description="Agrega tu Nequi, tu banco o tu efectivo con el botón +." />)}
          {tab === 'categories' && (categoryCount ? (
            <div className="space-y-6">
              {data.groups.filter((g) => g.categories.length).map((g, k) => (
                <section key={g.id} className="in" style={i(1 + k)}>
                  <h2 className="h-sec">{g.name}</h2>
                  <ul className="s1 divide mt-2 overflow-hidden">
                    {g.categories.map((c) => <CatalogRow key={c.id} leading={<CategoryIconTile iconName={c.iconName} colorHex={c.colorHex} size="sm" />} title={c.name} onPress={() => setEditing({ kind: 'category', item: c })} />)}
                  </ul>
                </section>
              ))}
            </div>
          ) : <EmptyState title="Sin categorías" description="Las categorías de tus grupos aparecerán aquí." />)}
          {tab === 'merchants' && (data.merchants.length ? (
            <section className="in" style={i(1)}>
              <ul className="s1 divide mt-2 overflow-hidden">
                {data.merchants.map((m) => <CatalogRow key={m.id} title={m.name} meta={[m.defaultCategoryName, m.institutionName].filter(Boolean).join(' · ') || undefined} onPress={() => setEditing({ kind: 'merchant', item: m })} />)}
              </ul>
            </section>
          ) : <EmptyState title="Sin comercios" description="Los comercios que uses aparecerán aquí." />)}
        </div>
      )}
      {data && (
        <Sheet open={!!editing} onClose={() => setEditing(undefined)} title={editing && sheetTitle(editing)} snap="full">
          {editing?.kind === 'account' && <AccountForm account={editing.item} accountTypes={data.accountTypes} institutions={data.institutions} onDone={done} />}
          {editing?.kind === 'category' && <CategoryForm category={editing.item} groups={data.groups} onDone={done} />}
          {editing?.kind === 'merchant' && <MerchantForm merchant={editing.item} groups={data.groups} onDone={done} />}
        </Sheet>
      )}
    </section>
  )
}
