import { useState } from 'react'
import { CATEGORY_COLORS, CATEGORY_ICONS, CategoryIcon, CategoryIconTile, Field, SelectField, categoryTone, cn, useSubmit } from '@/shared/ui'
import { catalogsApi } from '../api/catalogsApi'
import type { CatalogsCategory, CategoryGroup } from '../types'
import { FormFooter } from './FormFooter'

export function CategoryForm({ category, groups, onDone }: { category?: CatalogsCategory; groups: CategoryGroup[]; onDone: () => void }) {
  const [name, setName] = useState(category?.name ?? '')
  const [groupId, setGroupId] = useState(category?.groupId ?? groups[0]?.id ?? '')
  const [colorHex, setColor] = useState(category?.colorHex ?? CATEGORY_COLORS[0].hex)
  const [iconName, setIcon] = useState(category?.iconName ?? 'tag')
  const save = useSubmit(async () => { await catalogsApi.saveCategory({ name: name.trim(), categoryGroupId: groupId, colorHex, iconName }, category?.id); onDone() }, 'No pudimos guardar la categoría.')
  const choice = (selected: boolean) => cn('press grid size-11 place-items-center rounded-[14px]', selected && 'outline-2 outline-offset-2 outline-[var(--focus)]')

  return (
    <form onSubmit={(e) => { e.preventDefault(); void save.submit() }} className="space-y-4 px-2 pb-2">
      <div className="flex items-center gap-3"><CategoryIconTile iconName={iconName} colorHex={colorHex} size="lg" /><div className="flex-1"><Field label="Nombre" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /></div></div>
      <SelectField label="Grupo" options={groups} value={groupId} onChange={(e) => setGroupId(e.target.value)} />
      <fieldset><legend className="kick px-1">Color</legend>
        <div className="mt-2 flex flex-wrap gap-2 px-1">{CATEGORY_COLORS.map((c) => (
          <button key={c.hex} type="button" aria-label={c.name} aria-pressed={c.hex === colorHex} onClick={() => setColor(c.hex)} className={choice(c.hex === colorHex)} style={{ background: categoryTone(c.hex).bg }} />
        ))}</div>
      </fieldset>
      <fieldset><legend className="kick px-1">Icono</legend>
        <div className="mt-2 flex flex-wrap gap-2 px-1">{CATEGORY_ICONS.map((i) => (
          <button key={i.id} type="button" aria-label={i.name} aria-pressed={i.id === iconName} onClick={() => setIcon(i.id)} className={cn(choice(i.id === iconName), 'bg-s2 text-text')}><CategoryIcon name={i.id} className="size-5" /></button>
        ))}</div>
      </fieldset>
      <FormFooter save={save} ready={!!name.trim() && !!groupId} label={category ? 'Guardar cambios' : 'Crear categoría'} removeLabel="Eliminar categoría"
        onRemove={category && (async () => { await catalogsApi.removeCategory(category.id); onDone() })} />
    </form>
  )
}
