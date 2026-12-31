import { getCategoryById } from '../../data/categories'
import { CategoryIcon } from '../ui/CategoryIcon'
import { CopyIcon, PencilIcon, TrashIcon } from '../ui/icons'
import { formatCurrency } from '../../lib/format'
import { formatDisplayDate } from '../../lib/date'
import type { Transaction } from '../../types'

interface TransactionListProps {
  transactions: Transaction[]
  onEdit: (transaction: Transaction) => void
  onDuplicate: (transaction: Transaction) => void
  onDeleteRequest: (transaction: Transaction) => void
}

export function TransactionList({ transactions, onEdit, onDuplicate, onDeleteRequest }: TransactionListProps) {
  return (
    <ul className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
      {transactions.map((transaction) => {
        const category = getCategoryById(transaction.categoryId)
        return (
          <li key={transaction.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            {category && <CategoryIcon category={category} size="md" />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                {transaction.description}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {category?.name ?? 'Uncategorized'} &middot; {formatDisplayDate(transaction.date)}
              </p>
            </div>
            <span
              className="shrink-0 text-sm font-semibold tabular-nums"
              style={{
                color: transaction.type === 'income' ? 'var(--viz-income)' : 'var(--viz-expense)',
              }}
            >
              {transaction.type === 'income' ? '+' : '-'}
              {formatCurrency(transaction.amount)}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(transaction)}
                aria-label={`Edit ${transaction.description}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <PencilIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDuplicate(transaction)}
                aria-label={`Duplicate ${transaction.description}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <CopyIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteRequest(transaction)}
                aria-label={`Delete ${transaction.description}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
