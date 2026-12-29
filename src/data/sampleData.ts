import { addMonths, monthKey, startOfMonth, toISODate } from '../lib/date'
import { createId } from '../lib/id'
import type { Budget, Transaction, TransactionType } from '../types'

interface TransactionTemplate {
  day: number
  type: TransactionType
  categoryId: string
  amount: number
  description: string
}

const RECURRING_TEMPLATES: TransactionTemplate[] = [
  { day: 1, type: 'income', categoryId: 'salary', amount: 4850, description: 'Monthly salary' },
  { day: 3, type: 'expense', categoryId: 'housing', amount: 1450, description: 'Rent payment' },
  { day: 4, type: 'expense', categoryId: 'bills', amount: 118, description: 'Electricity bill' },
  { day: 4, type: 'expense', categoryId: 'bills', amount: 62, description: 'Internet & phone' },
  { day: 6, type: 'expense', categoryId: 'food', amount: 94, description: 'Weekly groceries' },
  { day: 7, type: 'expense', categoryId: 'transportation', amount: 45, description: 'Gas station' },
  { day: 9, type: 'expense', categoryId: 'entertainment', amount: 16, description: 'Streaming subscription' },
  { day: 11, type: 'expense', categoryId: 'food', amount: 88, description: 'Weekly groceries' },
  { day: 12, type: 'expense', categoryId: 'shopping', amount: 132, description: 'Clothing store' },
  { day: 15, type: 'income', categoryId: 'freelance', amount: 620, description: 'Freelance project payment' },
  { day: 16, type: 'expense', categoryId: 'healthcare', amount: 55, description: 'Pharmacy' },
  { day: 18, type: 'expense', categoryId: 'food', amount: 101, description: 'Weekly groceries' },
  { day: 19, type: 'expense', categoryId: 'transportation', amount: 38, description: 'Rideshare' },
  { day: 21, type: 'income', categoryId: 'investments', amount: 210, description: 'Dividend payout' },
  { day: 22, type: 'expense', categoryId: 'entertainment', amount: 54, description: 'Dinner with friends' },
  { day: 24, type: 'expense', categoryId: 'food', amount: 97, description: 'Weekly groceries' },
  { day: 26, type: 'expense', categoryId: 'bills', amount: 29, description: 'Mobile data plan' },
  { day: 28, type: 'expense', categoryId: 'transportation', amount: 60, description: 'Car insurance' },
]

const ONE_OFF_TEMPLATES: Record<number, TransactionTemplate[]> = {
  0: [
    { day: 8, type: 'expense', categoryId: 'travel', amount: 340, description: 'Weekend trip booking' },
  ],
  1: [
    { day: 13, type: 'expense', categoryId: 'education', amount: 149, description: 'Online course' },
    { day: 20, type: 'income', categoryId: 'gifts', amount: 100, description: 'Birthday gift' },
  ],
  2: [
    { day: 5, type: 'expense', categoryId: 'shopping', amount: 289, description: 'New headphones' },
    { day: 17, type: 'expense', categoryId: 'healthcare', amount: 180, description: 'Dental checkup' },
  ],
  3: [
    { day: 10, type: 'expense', categoryId: 'travel', amount: 520, description: 'Flight tickets' },
    { day: 23, type: 'income', categoryId: 'other-income', amount: 75, description: 'Marketplace sale' },
  ],
  4: [
    { day: 14, type: 'expense', categoryId: 'entertainment', amount: 72, description: 'Concert tickets' },
  ],
  5: [
    { day: 2, type: 'expense', categoryId: 'shopping', amount: 410, description: 'New laptop accessories' },
    { day: 19, type: 'income', categoryId: 'freelance', amount: 380, description: 'Logo design project' },
  ],
}

export function generateSampleTransactions(now: Date = new Date()): Transaction[] {
  const transactions: Transaction[] = []

  for (let monthsAgo = 5; monthsAgo >= 0; monthsAgo--) {
    const monthStart = addMonths(startOfMonth(now), -monthsAgo)
    const variation = 1 + ((5 - monthsAgo) % 3) * 0.04

    for (const template of RECURRING_TEMPLATES) {
      const date = new Date(monthStart.getFullYear(), monthStart.getMonth(), template.day)
      if (date > now) continue

      transactions.push({
        id: createId(),
        type: template.type,
        categoryId: template.categoryId,
        amount: Math.round(template.amount * variation * 100) / 100,
        description: template.description,
        date: toISODate(date),
        createdAt: date.toISOString(),
      })
    }

    for (const template of ONE_OFF_TEMPLATES[monthsAgo] ?? []) {
      const date = new Date(monthStart.getFullYear(), monthStart.getMonth(), template.day)
      if (date > now) continue

      transactions.push({
        id: createId(),
        type: template.type,
        categoryId: template.categoryId,
        amount: template.amount,
        description: template.description,
        date: toISODate(date),
        createdAt: date.toISOString(),
      })
    }
  }

  return transactions.sort((a, b) => b.date.localeCompare(a.date))
}

const SAMPLE_BUDGET_LIMITS: Record<string, number> = {
  housing: 1500,
  food: 500,
  transportation: 250,
  entertainment: 100,
  bills: 200,
  shopping: 150,
}

export function generateSampleBudgets(now: Date = new Date()): Budget[] {
  const month = monthKey(now)

  return Object.entries(SAMPLE_BUDGET_LIMITS).map(([categoryId, limit]) => ({
    id: createId(),
    categoryId,
    month,
    limit,
  }))
}
