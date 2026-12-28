import { describe, expect, it } from 'vitest'
import { getTotals, getMonthlySummaries, getCategoryBreakdown, getRecentTransactions } from './stats'
import { buildTransaction } from '../test/test-utils'

describe('getTotals', () => {
  it('sums income and expenses separately and computes the balance', () => {
    const transactions = [
      buildTransaction({ type: 'income', amount: 1000 }),
      buildTransaction({ type: 'expense', amount: 300 }),
      buildTransaction({ type: 'expense', amount: 200 }),
    ]

    expect(getTotals(transactions)).toEqual({ income: 1000, expenses: 500, balance: 500 })
  })

  it('returns zeros for an empty list', () => {
    expect(getTotals([])).toEqual({ income: 0, expenses: 0, balance: 0 })
  })
})

describe('getMonthlySummaries', () => {
  it('buckets transactions into the correct month and ignores unrelated months', () => {
    const now = new Date(2026, 5, 15)
    const transactions = [
      buildTransaction({ type: 'income', amount: 500, date: '2026-06-01' }),
      buildTransaction({ type: 'expense', amount: 120, date: '2026-06-10' }),
      buildTransaction({ type: 'expense', amount: 999, date: '2025-01-01' }),
    ]

    const summaries = getMonthlySummaries(transactions, 3, now)

    expect(summaries).toHaveLength(3)
    const juneSummary = summaries[summaries.length - 1]
    expect(juneSummary.income).toBe(500)
    expect(juneSummary.expenses).toBe(120)
  })
})

describe('getCategoryBreakdown', () => {
  it('groups by category, sorts descending and computes percentages', () => {
    const transactions = [
      buildTransaction({ type: 'expense', categoryId: 'food', amount: 100 }),
      buildTransaction({ type: 'expense', categoryId: 'food', amount: 50 }),
      buildTransaction({ type: 'expense', categoryId: 'housing', amount: 150 }),
      buildTransaction({ type: 'income', categoryId: 'salary', amount: 5000 }),
    ]

    const breakdown = getCategoryBreakdown(transactions, 'expense')

    expect(breakdown).toHaveLength(2)
    expect(breakdown[0]).toMatchObject({ categoryId: 'food', total: 150, percentage: 50 })
    expect(breakdown[1]).toMatchObject({ categoryId: 'housing', total: 150, percentage: 50 })
  })

  it('returns an empty array when there is nothing of that type', () => {
    expect(getCategoryBreakdown([], 'expense')).toEqual([])
  })
})

describe('getRecentTransactions', () => {
  it('returns the most recent transactions first, limited to the given count', () => {
    const transactions = [
      buildTransaction({ id: 'a', date: '2026-01-01' }),
      buildTransaction({ id: 'b', date: '2026-03-01' }),
      buildTransaction({ id: 'c', date: '2026-02-01' }),
    ]

    const recent = getRecentTransactions(transactions, 2)

    expect(recent.map((t) => t.id)).toEqual(['b', 'c'])
  })
})
