import { getCategoryById } from '../data/categories'
import { lastNMonths, monthKey, monthLabel } from './date'
import type { Transaction } from '../types'

export function getTotals(transactions: Transaction[]) {
  let income = 0
  let expenses = 0

  for (const transaction of transactions) {
    if (transaction.type === 'income') income += transaction.amount
    else expenses += transaction.amount
  }

  return { income, expenses, balance: income - expenses }
}

export interface MonthlySummary {
  key: string
  label: string
  income: number
  expenses: number
}

export function getMonthlySummaries(
  transactions: Transaction[],
  months = 6,
  now: Date = new Date(),
): MonthlySummary[] {
  const monthDates = lastNMonths(months, now)
  const summaries = new Map<string, MonthlySummary>(
    monthDates.map((date) => [
      monthKey(date),
      { key: monthKey(date), label: monthLabel(date), income: 0, expenses: 0 },
    ]),
  )

  for (const transaction of transactions) {
    const key = transaction.date.slice(0, 7)
    const summary = summaries.get(key)
    if (!summary) continue
    if (transaction.type === 'income') summary.income += transaction.amount
    else summary.expenses += transaction.amount
  }

  return Array.from(summaries.values())
}

export interface CategoryBreakdownItem {
  categoryId: string
  name: string
  color: string
  icon: string
  total: number
  percentage: number
}

export function getCategoryBreakdown(
  transactions: Transaction[],
  type: Transaction['type'],
): CategoryBreakdownItem[] {
  const totalsByCategory = new Map<string, number>()

  for (const transaction of transactions) {
    if (transaction.type !== type) continue
    totalsByCategory.set(
      transaction.categoryId,
      (totalsByCategory.get(transaction.categoryId) ?? 0) + transaction.amount,
    )
  }

  const grandTotal = Array.from(totalsByCategory.values()).reduce((sum, value) => sum + value, 0)

  return Array.from(totalsByCategory.entries())
    .map(([categoryId, total]) => {
      const category = getCategoryById(categoryId)
      return {
        categoryId,
        name: category?.name ?? 'Unknown',
        color: category?.color ?? '#64748b',
        icon: category?.icon ?? 'more-horizontal',
        total,
        percentage: grandTotal === 0 ? 0 : (total / grandTotal) * 100,
      }
    })
    .sort((a, b) => b.total - a.total)
}

export function getRecentTransactions(transactions: Transaction[], count = 5): Transaction[] {
  return [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, count)
}
