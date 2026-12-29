import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { ProgressBar } from '../ui/ProgressBar'
import { AlertTriangleIcon, TargetIcon } from '../ui/icons'
import { formatCurrency, formatPercent } from '../../lib/format'
import { getBudgetOverview, type BudgetProgress } from '../../lib/budgets'

interface BudgetOverviewProps {
  progress: BudgetProgress[]
}

export function BudgetOverview({ progress }: BudgetOverviewProps) {
  const overview = getBudgetOverview(progress)
  const attention = progress.filter((item) => item.status !== 'on-track').slice(0, 4)

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">Budget overview</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">This month</p>
      </div>

      {progress.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<TargetIcon className="h-6 w-6" />}
            title="No budgets set"
            description="Create monthly budgets to track your spending by category."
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
        <div className="mt-5 flex flex-col gap-5">
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {formatCurrency(overview.totalSpent)} of {formatCurrency(overview.totalBudgeted)}
              </span>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {formatPercent(overview.percentage)}
              </span>
            </div>
            <div className="mt-2">
              <ProgressBar
                percentage={overview.percentage}
                color={
                  overview.percentage >= 100
                    ? 'var(--viz-expense)'
                    : overview.percentage >= 80
                      ? 'var(--viz-warning)'
                      : 'var(--viz-balance)'
                }
                label={`Overall budget usage, ${formatPercent(overview.percentage)}`}
              />
            </div>
          </div>

          {attention.length > 0 && (
            <ul className="flex flex-col gap-2">
              {attention.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2 truncate text-slate-700 dark:text-slate-200">
                    <AlertTriangleIcon
                      className={`h-4 w-4 shrink-0 ${
                        item.status === 'exceeded'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    />
                    <span className="truncate">{item.categoryName}</span>
                  </span>
                  <span
                    className={`shrink-0 font-medium ${
                      item.status === 'exceeded'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {formatPercent(item.percentage)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <Link
            to="/budgets"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            View all budgets
          </Link>
        </div>
      )}
    </Card>
  )
}
