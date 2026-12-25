import type { ComponentType, SVGProps } from 'react'
import { cn } from './cn'
import { categoryTone } from './tone'
import {
  LuBookOpen, LuBus, LuDumbbell, LuGraduationCap, LuHeartPulse, LuHome,
  LuLightbulb, LuPartyPopper, LuPiggyBank, LuShirt, LuShoppingCart, LuTag, LuUtensils,
} from './icons'

type IconComp = ComponentType<SVGProps<SVGSVGElement>>

const byName: Record<string, IconComp> = {
  cart: LuShoppingCart,
  bus: LuBus,
  utensils: LuUtensils,
  bulb: LuLightbulb,
  home: LuHome,
  health: LuHeartPulse,
  fun: LuPartyPopper,
  gym: LuDumbbell,
  book: LuBookOpen,
  shirt: LuShirt,
  piggy: LuPiggyBank,
  tag: LuTag,
  education: LuGraduationCap,
}

/** Resolve API `IconName` to a lucide-style line icon component. */
export function resolveCategoryIcon(iconName?: string): IconComp {
  if (!iconName) return LuTag
  return byName[iconName] ?? byName[iconName.toLowerCase()] ?? LuTag
}

export interface CategoryIconProps {
  name?: string
  className?: string
}

/** Line icon for a category (no emoji). */
export function CategoryIcon({ name, className }: CategoryIconProps) {
  const Icon = resolveCategoryIcon(name)
  return <Icon className={cn('size-[18px]', className)} />
}

/**
 * @deprecated Prefer <CategoryIcon /> or <CategoryIconTile />. Kept as a thin wrapper
 * so existing call sites keep compiling while returning a React node (not a string).
 */
export const categoryIcon = (iconName?: string, className?: string) => (
  <CategoryIcon name={iconName} className={className} />
)

export interface CategoryIconTileProps {
  iconName?: string
  colorHex?: string
  className?: string
  iconClassName?: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeCls = { sm: 'size-9', md: 'size-10', lg: 'size-11' } as const
const iconSizeCls = { sm: 'size-4', md: 'size-[18px]', lg: 'size-5' } as const

/**
 * Solid tile in the category's envelope colour.
 */
export function CategoryIconTile({ iconName, colorHex, className, iconClassName, size = 'md' }: CategoryIconTileProps) {
  const Icon = resolveCategoryIcon(iconName)
  const tone = categoryTone(colorHex)
  return (
    <span
      aria-hidden
      className={cn('grid shrink-0 place-items-center rounded-[12px]', sizeCls[size], className)}
      style={{ background: tone.bg, color: tone.ink }}
    >
      <Icon className={cn(iconSizeCls[size], iconClassName)} />
    </span>
  )
}
/** What the user can choose from. */
export const CATEGORY_ICONS = [
  { id: 'cart', name: 'Carrito' }, { id: 'utensils', name: 'Cubiertos' }, { id: 'bus', name: 'Bus' }, { id: 'home', name: 'Casa' }, { id: 'bulb', name: 'Bombillo' }, { id: 'health', name: 'Salud' },
  { id: 'gym', name: 'Pesas' }, { id: 'book', name: 'Libro' }, { id: 'education', name: 'Birrete' }, { id: 'fun', name: 'Fiesta' }, { id: 'shirt', name: 'Camiseta' }, { id: 'piggy', name: 'Alcancía' }, { id: 'tag', name: 'Etiqueta' },
]
