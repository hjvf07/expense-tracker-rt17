import { getBudgetProgress } from './budgets'
import {
  addMonths,
  endOfMonth,
  endOfYear,
  monthKey,
  monthLabel,
  parseISODate,
  startOfMonth,
  startOfYear,
  toISODate,
} from './date'
import type { MonthlySummary } from './stats'
import type { Budget, Transaction } from '../types'

export type ReportPreset = 'this-month' | 'last-month' | 'last-3-months' | 'this-year' | 'custom'

export interface DateRange {
  start: string
  end: string
}

export const REPORT_PRESETS: { value: ReportPreset; label: string }[] = [
  { value: 'this-month', label: 'This month' },
  { value: 'last-month', label: 'Last month' },
  { value: 'last-3-months', label: 'Last 3 months' },
  { value: 'this-year', label: 'This year' },
  { value: 'custom', label: 'Custom range' },
]

export function getPresetRange(preset: Exclude<ReportPreset, 'custom'>, now: Date = new Date()): DateRange {
  switch (preset) {
    case 'this-month':
      return { start: toISODate(startOfMonth(now)), end: toISODate(endOfMonth(now)) }
    case 'last-month': {
      const lastMonth = addMonths(startOfMonth(now), -1)
      return { start: toISODate(lastMonth), end: toISODate(endOfMonth(lastMonth)) }
    }
    case 'last-3-months':
      return { start: toISODate(addMonths(startOfMonth(now), -2)), end: toISODate(endOfMonth(now)) }
    case 'this-year':
      return { start: toISODate(startOfYear(now)), end: toISODate(endOfYear(now)) }
  }
}

export function isValidDateRange(range: DateRange): boolean {
  const start = parseISODate(range.start)
  const end = parseISODate(range.end)
  if (!start || !end) return false
  return start.getTime() <= end.getTime()
}

export function filterTransactionsByRange(transactions: Transaction[], range: DateRange): Transaction[] {
  if (!isValidDateRange(range)) return []
  return transactions.filter((transaction) => transaction.date >= range.start && transaction.date <= range.end)
}

export interface ReportSummary {
  income: number
  expenses: number
  net: number
  savingsRate: number
}

export function getReportSummary(transactions: Transaction[]): ReportSummary {
  let income = 0
  let expenses = 0

  for (const transaction of transactions) {
    if (transaction.type === 'income') income += transaction.amount
    else expenses += transaction.amount
  }

  const net = income - expenses
  return { income, expenses, net, savingsRate: income === 0 ? 0 : (net / income) * 100 }
}

export function getMonthKeysInRange(range: DateRange): string[] {
  if (!isValidDateRange(range)) return []

  const start = parseISODate(range.start)
  const end = parseISODate(range.end)
  if (!start || !end) return []

  const keys: string[] = []
  let cursor = startOfMonth(start)
  const last = startOfMonth(end)
  while (cursor.getTime() <= last.getTime()) {
    keys.push(monthKey(cursor))
    cursor = addMonths(cursor, 1)
  }
  return keys
}

export function getReportTrend(transactions: Transaction[], range: DateRange): MonthlySummary[] {
  const keys = getMonthKeysInRange(range)
  const summaries = new Map<string, MonthlySummary>(
    keys.map((key) => {
      const [year, month] = key.split('-').map(Number)
      return [key, { key, label: monthLabel(new Date(year, month - 1, 1)), income: 0, expenses: 0 }]
    }),
  )

  for (const transaction of transactions) {
    const summary = summaries.get(transaction.date.slice(0, 7))
    if (!summary) continue
    if (transaction.type === 'income') summary.income += transaction.amount
    else summary.expenses += transaction.amount
  }

  return Array.from(summaries.values())
}

export interface BudgetComparisonItem {
  categoryId: string
  categoryName: string
  categoryColor: string
  categoryIcon: string
  budgeted: number
  actual: number
  remaining: number
  percentage: number
}

export function getReportBudgetComparison(
  budgets: Budget[],
  transactions: Transaction[],
  range: DateRange,
): BudgetComparisonItem[] {
  const totals = new Map<string, BudgetComparisonItem>()

  for (const month of getMonthKeysInRange(range)) {
    for (const item of getBudgetProgress(budgets, transactions, month)) {
      const existing = totals.get(item.categoryId)
      if (existing) {
        existing.budgeted += item.limit
        existing.actual += item.spent
      } else {
        totals.set(item.categoryId, {
          categoryId: item.categoryId,
          categoryName: item.categoryName,
          categoryColor: item.categoryColor,
          categoryIcon: item.categoryIcon,
          budgeted: item.limit,
          actual: item.spent,
          remaining: 0,
          percentage: 0,
        })
      }
    }
  }

  return Array.from(totals.values())
    .map((item) => ({
      ...item,
      remaining: item.budgeted - item.actual,
      percentage: item.budgeted === 0 ? (item.actual > 0 ? 100 : 0) : (item.actual / item.budgeted) * 100,
    }))
    .sort((a, b) => b.percentage - a.percentage)
}
