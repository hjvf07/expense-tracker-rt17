import { CATEGORY_ICONS, type CategoryIconName } from './icons'
import type { Category } from '../../types'

interface CategoryIconProps {
  category: Pick<Category, 'icon' | 'color' | 'name'>
  size?: 'sm' | 'md' | 'lg'
}

const SIZE_CLASSES: Record<NonNullable<CategoryIconProps['size']>, string> = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-12 w-12',
}

const ICON_SIZE_CLASSES: Record<NonNullable<CategoryIconProps['size']>, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4.5 w-4.5',
  lg: 'h-6 w-6',
}

export function CategoryIcon({ category, size = 'md' }: CategoryIconProps) {
  const Icon = CATEGORY_ICONS[category.icon as CategoryIconName] ?? CATEGORY_ICONS['more-horizontal']

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${SIZE_CLASSES[size]}`}
      style={{ backgroundColor: `${category.color}1f`, color: category.color }}
      aria-hidden="true"
    >
      <Icon className={ICON_SIZE_CLASSES[size]} />
    </span>
  )
}
