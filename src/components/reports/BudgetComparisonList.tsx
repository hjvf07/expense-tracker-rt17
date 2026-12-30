import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'
import { CategoryIcon } from '../ui/CategoryIcon'
import { EmptyState } from '../ui/EmptyState'
import { ProgressBar } from '../ui/ProgressBar'
import { TargetIcon } from '../ui/icons'
import { formatCurrency, formatPercent } from '../../lib/format'
import type { BudgetComparisonItem } from '../../lib/reports'

interface BudgetComparisonListProps {
  items: BudgetComparisonItem[]
}

export function BudgetComparisonList({ items }: BudgetComparisonListProps) {
  return (
    <Card>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">Budgeted vs. actual</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400">Monthly budgets within the selected period</p>

      {items.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<TargetIcon className="h-6 w-6" />}
            title="No budgets for this period"
            description="Create monthly budgets to compare your actual spending against them here."
            action={
              <Link
                to="/budgets"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
              >
                Go to budgets
              </Link>
            }
          />
        </div>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {items.map((item) => (
            <li key={item.categoryId}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <CategoryIcon
                    category={{ icon: item.categoryIcon, color: item.categoryColor, name: item.categoryName }}
                    size="sm"
                  />
                  <span className="truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    {item.categoryName}
                  </span>
                </div>
                <div className="flex shrink-0 items-baseline gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(item.actual)}
                    <span className="font-normal text-slate-400 dark:text-slate-500">
                      {' '}
                      of {formatCurrency(item.budgeted)}
                    </span>
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      item.percentage >= 100
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {formatPercent(item.percentage)}
                  </span>
                </div>
              </div>
              <div className="mt-2">
                <ProgressBar
                  percentage={item.percentage}
                  color={
                    item.percentage >= 100
                      ? 'var(--viz-expense)'
                      : item.percentage >= 80
                        ? 'var(--viz-warning)'
                        : item.categoryColor
                  }
                  label={`${item.categoryName} budget usage, ${formatPercent(item.percentage)}`}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
