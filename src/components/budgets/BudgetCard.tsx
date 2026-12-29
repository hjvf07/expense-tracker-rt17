import { Card } from '../ui/Card'
import { CategoryIcon } from '../ui/CategoryIcon'
import { ProgressBar } from '../ui/ProgressBar'
import { AlertTriangleIcon, PencilIcon, TrashIcon } from '../ui/icons'
import { formatCurrency, formatPercent } from '../../lib/format'
import type { BudgetProgress } from '../../lib/budgets'

interface BudgetCardProps {
  item: BudgetProgress
  onEdit: () => void
  onDelete: () => void
}

const STATUS_BAR_COLOR: Record<BudgetProgress['status'], string | null> = {
  'on-track': null,
  warning: 'var(--viz-warning)',
  exceeded: 'var(--viz-expense)',
}

const STATUS_BADGE: Record<BudgetProgress['status'], { label: string; className: string } | null> = {
  'on-track': null,
  warning: { label: 'Near limit', className: 'text-amber-600 dark:text-amber-400' },
  exceeded: { label: 'Over budget', className: 'text-rose-600 dark:text-rose-400' },
}

export function BudgetCard({ item, onEdit, onDelete }: BudgetCardProps) {
  const badge = STATUS_BADGE[item.status]
  const barColor = STATUS_BAR_COLOR[item.status] ?? item.categoryColor

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <CategoryIcon
            category={{ icon: item.categoryIcon, color: item.categoryColor, name: item.categoryName }}
            size="md"
          />
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900 dark:text-white">{item.categoryName}</p>
            {badge && (
              <span className={`inline-flex items-center gap-1 text-xs font-medium ${badge.className}`}>
                <AlertTriangleIcon className="h-3.5 w-3.5" />
                {badge.label}
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${item.categoryName} budget`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${item.categoryName} budget`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <ProgressBar
        percentage={item.percentage}
        color={barColor}
        label={`${item.categoryName} budget usage, ${formatPercent(item.percentage)}`}
      />

      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-500 dark:text-slate-400">
          {formatCurrency(item.spent)} of {formatCurrency(item.limit)}
        </span>
        <span
          className={
            item.remaining < 0
              ? 'font-medium text-rose-600 dark:text-rose-400'
              : 'font-medium text-slate-700 dark:text-slate-200'
          }
        >
          {item.remaining >= 0
            ? `${formatCurrency(item.remaining)} left`
            : `${formatCurrency(Math.abs(item.remaining))} over`}
        </span>
      </div>
    </Card>
  )
}
