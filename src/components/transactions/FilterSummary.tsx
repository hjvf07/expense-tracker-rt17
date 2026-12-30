import { formatCurrency } from '../../lib/format'

interface FilterSummaryProps {
  count: number
  income: number
  expenses: number
}

export function FilterSummary({ count, income, expenses }: FilterSummaryProps) {
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
      <span className="font-medium text-slate-700 dark:text-slate-200">
        {count} {count === 1 ? 'transaction' : 'transactions'}
      </span>
      <span aria-hidden="true">&middot;</span>
      <span>
        Income{' '}
        <span className="font-medium tabular-nums" style={{ color: 'var(--viz-income)' }}>
          {formatCurrency(income)}
        </span>
      </span>
      <span aria-hidden="true">&middot;</span>
      <span>
        Expenses{' '}
        <span className="font-medium tabular-nums" style={{ color: 'var(--viz-expense)' }}>
          {formatCurrency(expenses)}
        </span>
      </span>
    </p>
  )
}
