import { getCategoryById } from '../data/categories'
import type { Budget, Transaction } from '../types'

export type BudgetStatus = 'on-track' | 'warning' | 'exceeded'

const WARNING_THRESHOLD = 80

export interface BudgetProgress {
  id: string
  categoryId: string
  categoryName: string
  categoryColor: string
  categoryIcon: string
  month: string
  limit: number
  spent: number
  remaining: number
  percentage: number
  status: BudgetStatus
}

export function getBudgetStatus(percentage: number): BudgetStatus {
  if (percentage >= 100) return 'exceeded'
  if (percentage >= WARNING_THRESHOLD) return 'warning'
  return 'on-track'
}

export function getBudgetProgress(
  budgets: Budget[],
  transactions: Transaction[],
  month: string,
): BudgetProgress[] {
  const spentByCategory = new Map<string, number>()

  for (const transaction of transactions) {
    if (transaction.type !== 'expense') continue
    if (transaction.date.slice(0, 7) !== month) continue
    spentByCategory.set(
      transaction.categoryId,
      (spentByCategory.get(transaction.categoryId) ?? 0) + transaction.amount,
    )
  }

  return budgets
    .filter((budget) => budget.month === month)
    .map((budget) => {
      const category = getCategoryById(budget.categoryId)
      const spent = spentByCategory.get(budget.categoryId) ?? 0
      const percentage = budget.limit === 0 ? (spent > 0 ? 100 : 0) : (spent / budget.limit) * 100

      return {
        id: budget.id,
        categoryId: budget.categoryId,
        categoryName: category?.name ?? 'Unknown',
        categoryColor: category?.color ?? '#64748b',
        categoryIcon: category?.icon ?? 'more-horizontal',
        month: budget.month,
        limit: budget.limit,
        spent,
        remaining: budget.limit - spent,
        percentage,
        status: getBudgetStatus(percentage),
      }
    })
    .sort((a, b) => b.percentage - a.percentage)
}

export interface BudgetOverviewSummary {
  totalBudgeted: number
  totalSpent: number
  totalRemaining: number
  percentage: number
  trackedCount: number
  warningCount: number
  exceededCount: number
}

export function getBudgetOverview(progress: BudgetProgress[]): BudgetOverviewSummary {
  const totalBudgeted = progress.reduce((sum, item) => sum + item.limit, 0)
  const totalSpent = progress.reduce((sum, item) => sum + item.spent, 0)

  return {
    totalBudgeted,
    totalSpent,
    totalRemaining: totalBudgeted - totalSpent,
    percentage: totalBudgeted === 0 ? 0 : (totalSpent / totalBudgeted) * 100,
    trackedCount: progress.length,
    warningCount: progress.filter((item) => item.status === 'warning').length,
    exceededCount: progress.filter((item) => item.status === 'exceeded').length,
  }
}
