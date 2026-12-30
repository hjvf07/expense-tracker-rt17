import { CATEGORIES } from '../../data/categories'
import { SearchIcon } from '../ui/icons'
import type { SortDirection, SortField, TransactionType } from '../../types'

export type TypeFilter = 'all' | TransactionType
export type SortValue = `${SortField}-${SortDirection}`

interface TransactionFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  typeFilter: TypeFilter
  onTypeFilterChange: (value: TypeFilter) => void
  categoryFilter: string
  onCategoryFilterChange: (value: string) => void
  sortValue: SortValue
  onSortChange: (value: SortValue) => void
}

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: 'date-desc', label: 'Date (newest first)' },
  { value: 'date-asc', label: 'Date (oldest first)' },
  { value: 'amount-desc', label: 'Amount (high to low)' },
  { value: 'amount-asc', label: 'Amount (low to high)' },
  { value: 'description-asc', label: 'Description (A-Z)' },
]

export const selectClass =
  'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'

export function TransactionFilters({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  sortValue,
  onSortChange,
}: TransactionFiltersProps) {
  const visibleCategories =
    typeFilter === 'all' ? CATEGORIES : CATEGORIES.filter((category) => category.type === typeFilter)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative flex-1 sm:min-w-[220px]">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search transactions"
          aria-label="Search transactions"
          className={`${selectClass} w-full pl-9`}
        />
      </div>

      <select
        value={typeFilter}
        onChange={(event) => onTypeFilterChange(event.target.value as TypeFilter)}
        aria-label="Filter by type"
        className={selectClass}
      >
        <option value="all">All types</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>

      <select
        value={categoryFilter}
        onChange={(event) => onCategoryFilterChange(event.target.value)}
        aria-label="Filter by category"
        className={selectClass}
      >
        <option value="all">All categories</option>
        {visibleCategories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <select
        value={sortValue}
        onChange={(event) => onSortChange(event.target.value as SortValue)}
        aria-label="Sort transactions"
        className={selectClass}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
