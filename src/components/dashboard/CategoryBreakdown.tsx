import { Card } from '../ui/Card'
import { CategoryIcon } from '../ui/CategoryIcon'
import { EmptyState } from '../ui/EmptyState'
import { TagIcon } from '../ui/icons'
import { formatCurrency, formatPercent } from '../../lib/format'
import type { CategoryBreakdownItem } from '../../lib/stats'

interface CategoryBreakdownProps {
  items: CategoryBreakdownItem[]
  subtitle?: string
  emptyTitle?: string
  emptyDescription?: string
}

export function CategoryBreakdown({
  items,
  subtitle = 'This month',
  emptyTitle = 'No expenses this month',
  emptyDescription = 'Expenses you add this month will appear here, grouped by category.',
}: CategoryBreakdownProps) {
  return (
    <Card>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
        Expense breakdown by category
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>

      {items.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<TagIcon className="h-6 w-6" />}
            title={emptyTitle}
            description={emptyDescription}
          />
        </div>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {items.map((item) => (
            <li key={item.categoryId}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <CategoryIcon category={item} size="sm" />
                  <span className="truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    {item.name}
                  </span>
                </div>
                <div className="flex shrink-0 items-baseline gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(item.total)}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {formatPercent(item.percentage)}
                  </span>
                </div>
              </div>
              <div
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                role="progressbar"
                aria-valuenow={Math.round(item.percentage)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${item.name} share of expenses`}
              >
                <div
                  className="h-full rounded-full"
                  style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
