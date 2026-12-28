import { useMemo } from 'react'
import { useTransactions } from '../hooks/useTransactions'
import { getCategoriesByType } from '../data/categories'
import { Card } from '../components/ui/Card'
import { CategoryIcon } from '../components/ui/CategoryIcon'
import { formatCurrency } from '../lib/format'
import type { Category } from '../types'

function CategorySection({ title, categories, totals }: {
  title: string
  categories: Category[]
  totals: Map<string, { total: number; count: number }>
}) {
  return (
    <section>
      <h2 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => {
          const summary = totals.get(category.id)
          return (
            <Card key={category.id} className="flex items-center gap-4">
              <CategoryIcon category={category} size="lg" />
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-900 dark:text-white">{category.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {summary?.count ?? 0} transaction{summary?.count === 1 ? '' : 's'}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {formatCurrency(summary?.total ?? 0)}
                </p>
              </div>
            </Card>
          )
        })}
      </div>
    </section>
  )
}

export function Categories() {
  const { transactions } = useTransactions()

  const totals = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>()
    for (const transaction of transactions) {
      const entry = map.get(transaction.categoryId) ?? { total: 0, count: 0 }
      entry.total += transaction.amount
      entry.count += 1
      map.set(transaction.categoryId, entry)
    }
    return map
  }, [transactions])

  const incomeCategories = getCategoriesByType('income')
  const expenseCategories = getCategoriesByType('expense')

  return (
    <div className="flex flex-col gap-8">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Every transaction is organized into one of these predefined categories, each with its own
        color and icon for quick recognition.
      </p>
      <CategorySection title="Income categories" categories={incomeCategories} totals={totals} />
      <CategorySection title="Expense categories" categories={expenseCategories} totals={totals} />
    </div>
  )
}
