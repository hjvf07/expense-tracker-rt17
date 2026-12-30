import { GridIcon, ListIcon, TagIcon, TargetIcon, TrendingUpIcon } from '../ui/icons'

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: GridIcon, end: true },
  { to: '/transactions', label: 'Transactions', icon: ListIcon, end: false },
  { to: '/categories', label: 'Categories', icon: TagIcon, end: false },
  { to: '/budgets', label: 'Budgets', icon: TargetIcon, end: false },
  { to: '/reports', label: 'Reports', icon: TrendingUpIcon, end: false },
] as const
