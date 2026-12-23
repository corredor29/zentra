import { useEffect, useMemo, useState } from 'react'
import { budgetsApi } from '../api/budgetsApi'
import { catalogsApi } from '@/features/catalogs'
import type { CatalogsCategory } from '@/features/catalogs'
import { CategoryIconTile, ErrorState, Sheet, SkeletonBlock, cn, formatCop } from '@/shared/ui'

export interface AssignCategorySheetProps {
  open: boolean
  onClose: () => void
  /** Category ids that already have a budget this period — shown as “ya asignada” (upsert tope). */
  assignedIds?: Iterable<string>
  /** Called after a successful upsert. */
  onAssigned: (categoryId: string) => void | Promise<void>
  /** When true, open-or-get period before upsert if needed. */
  ensurePeriod?: boolean
}

type Mode = 'pick' | 'amount' | 'create'

/**
 * Mobile sheet: pick an existing user category (or create one via POST /api/budgets/categories),
 * then set the monthly limit via category-budgets/upsert.
 */
export function AssignCategorySheet({ open, onClose, assignedIds, onAssigned, ensurePeriod }: AssignCategorySheetProps) {
  const assigned = useMemo(() => new Set(assignedIds ?? []), [assignedIds])
  const [catalog, setCatalog] = useState<CatalogsCategory[]>()
  const [groups, setGroups] = useState<{ id: string; name: string }[]>([])
  const [mode, setMode] = useState<Mode>('pick')
  const [picked, setPicked] = useState<CatalogsCategory | null>(null)
  const [raw, setRaw] = useState('')
  const [newName, setNewName] = useState('')
  const [groupId, setGroupId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const amount = Number(raw.replace(/\D/g, '')) || 0

  const reloadCatalog = () =>
    budgetsApi.listCategories()
      .then(setCatalog)
      .catch(() => setCatalog([]))

  useEffect(() => {
    if (!open) return
    setMode('pick')
    setPicked(null)
    setRaw('')
    setNewName('')
    setError(undefined)
    void reloadCatalog()
    void catalogsApi.listCategoryGroups()
      .then((gs) => {
        const mapped = gs.map((g) => ({ id: g.id, name: g.name }))
        setGroups(mapped)
        setGroupId((prev) => prev || mapped[0]?.id || '')
      })
      .catch(() => setGroups([]))
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const available = (catalog ?? []).filter((c) => !assigned.has(c.id))
  const list = available.length ? available : (catalog ?? [])

  const pick = (c: CatalogsCategory) => {
    setPicked(c)
    setRaw('')
    setError(undefined)
    setMode('amount')
  }

  const saveAmount = async () => {
    if (!picked || amount <= 0) return
    setSaving(true)
    setError(undefined)
    try {
      if (ensurePeriod) await budgetsApi.openOrGetDashboard()
      await budgetsApi.upsertCategoryBudget({
        categoryId: picked.id,
        initialAssignedLimit: amount,
      })
      await onAssigned(picked.id)
      onClose()
    } catch {
      setError('No se pudo asignar la categoría. Revisa el monto e inténtalo de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  const createCategory = async () => {
    const name = newName.trim()
    if (!name || !groupId) return
    setSaving(true)
    setError(undefined)
    try {
      const created = await budgetsApi.createCategory({
        categoryGroupId: groupId,
        name,
        colorHex: '#16A34A',
        iconName: 'tag',
      })
      await reloadCatalog()
      setPicked(created)
      setMode('amount')
      setRaw('')
    } catch {
      setError('No se pudo crear la categoría. ¿Ya existe ese nombre?')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Agregar sobre" snap="full" className="sheet bg-s2">
      <div className="space-y-3 px-2 pb-4">
        {mode === 'pick' && (
          <>
            <div className="flex items-center justify-between gap-2 px-2">
              <p className="kick">Tus categorías</p>
              <button
                type="button"
                onClick={() => { setMode('create'); setError(undefined) }}
                className="text-[13px] font-medium text-mint"
              >
                Crear categoría nueva
              </button>
            </div>
            {catalog === undefined && <SkeletonBlock h={48} lines={4} className="mx-2" />}
            {catalog && catalog.length === 0 && (
              <ErrorState message="Aún no tienes categorías. Crea una nueva para empezar." />
            )}
            {catalog && catalog.length > 0 && available.length === 0 && (
              <p className="px-2 text-[13px] text-muted">Todas ya tienen tope. Elige una para actualizar el monto.</p>
            )}
            <ul className="s1 divide overflow-hidden">
              {list.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => pick(c)} className="press flex w-full items-center gap-3 px-4 py-3 text-left">
                    <CategoryIconTile iconName={c.iconName} colorHex={c.colorHex} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium">{c.name}</span>
                      {assigned.has(c.id) && <span className="meta">Ya asignada · se actualiza el tope</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {mode === 'create' && (
          <>
            <button type="button" onClick={() => setMode('pick')} className="tap px-2 text-[14px] font-semibold text-mint">← Volver al catálogo</button>
            <p className="kick px-2">Nueva categoría</p>
            <label className="field mx-2 block px-4 py-3">
              <span className="kick">Nombre</span>
              <input
                className="mt-1 w-full text-[16px] font-medium"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. Café, Mascotas…"
                autoFocus
              />
            </label>
            {groups.length > 0 && (
              <label className="field mx-2 block px-4 py-3">
                <span className="kick">Grupo</span>
                <select
                  className="mt-1 w-full bg-transparent text-[15px]"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </label>
            )}
            {error && <p className="px-2 text-[13px] text-danger">{error}</p>}
            <button
              type="button"
              disabled={saving || !newName.trim() || !groupId}
              onClick={createCategory}
              className="cta press mx-2 h-14 w-[calc(100%-1rem)] text-[16px] disabled:opacity-50"
            >
              {saving ? 'Creando…' : 'Continuar'}
            </button>
          </>
        )}

        {mode === 'amount' && picked && (
          <>
            <button type="button" onClick={() => setMode('pick')} className="tap px-2 text-[14px] font-semibold text-mint">← Cambiar categoría</button>
            <div className="flex items-center gap-3 px-2">
              <CategoryIconTile iconName={picked.iconName} colorHex={picked.colorHex} size="lg" />
              <div>
                <p className="text-[16px] font-semibold">{picked.name}</p>
                <p className="meta">Tope inicial del mes</p>
              </div>
            </div>
            <label className="field block px-4 py-3">
              <span className="kick">Monto</span>
              <span className="flex items-baseline gap-1">
                <span className="text-muted">$</span>
                <input
                  className="num text-[28px] font-semibold tracking-[-0.03em]"
                  inputMode="numeric"
                  value={amount ? formatCop(amount).replace(/^\$\s?/, '') : ''}
                  onChange={(e) => setRaw(e.target.value)}
                  placeholder="0"
                />
              </span>
            </label>
            {error && <p className="px-2 text-[13px] text-danger">{error}</p>}
            <button
              type="button"
              disabled={saving || amount <= 0}
              onClick={saveAmount}
              className={cn('cta press h-14 w-full text-[16px] disabled:opacity-50')}
            >
              {saving ? 'Guardando…' : 'Guardar asignación'}
            </button>
          </>
        )}
      </div>
    </Sheet>
  )
}