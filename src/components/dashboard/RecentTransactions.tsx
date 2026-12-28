import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'
import { CategoryIcon } from '../ui/CategoryIcon'
import { EmptyState } from '../ui/EmptyState'
import { ListIcon } from '../ui/icons'
import { getCategoryById } from '../../data/categories'
import { formatCurrency } from '../../lib/format'
import { formatDisplayDate } from '../../lib/date'
import type { Transaction } from '../../types'

interface RecentTransactionsProps {
  transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Recent transactions
        </h3>
        <Link
          to="/transactions"
          className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          View all
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<ListIcon className="h-6 w-6" />}
            title="No transactions yet"
            description="Add your first income or expense to see it listed here."
          />
        </div>
      ) : (
        <ul className="mt-4 flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
          {transactions.map((transaction) => {
            const category = getCategoryById(transaction.categoryId)
            return (
              <li key={transaction.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                {category && <CategoryIcon category={category} size="sm" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                    {transaction.description}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {category?.name ?? 'Uncategorized'} &middot; {formatDisplayDate(transaction.date)}
                  </p>
                </div>
                <span
                  className="shrink-0 text-sm font-semibold"
                  style={{
                    color: transaction.type === 'income' ? 'var(--viz-income)' : 'var(--viz-expense)',
                  }}
                >
                  {transaction.type === 'income' ? '+' : '-'}
                  {formatCurrency(transaction.amount)}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
