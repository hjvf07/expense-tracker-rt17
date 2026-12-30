import { describe, expect, it } from 'vitest'
import {
  filterTransactionsByRange,
  getMonthKeysInRange,
  getPresetRange,
  getReportBudgetComparison,
  getReportSummary,
  getReportTrend,
  isValidDateRange,
} from './reports'
import { buildBudget, buildTransaction } from '../test/test-utils'

describe('getPresetRange', () => {
  const now = new Date(2026, 5, 15)

  it('resolves this-month to the full current month', () => {
    expect(getPresetRange('this-month', now)).toEqual({ start: '2026-06-01', end: '2026-06-30' })
  })

  it('resolves last-month to the full previous month', () => {
    expect(getPresetRange('last-month', now)).toEqual({ start: '2026-05-01', end: '2026-05-31' })
  })

  it('resolves last-3-months to a trailing window ending this month', () => {
    expect(getPresetRange('last-3-months', now)).toEqual({ start: '2026-04-01', end: '2026-06-30' })
  })

  it('resolves this-year to the full calendar year', () => {
    expect(getPresetRange('this-year', now)).toEqual({ start: '2026-01-01', end: '2026-12-31' })
  })

  it('handles a year boundary for last-month', () => {
    expect(getPresetRange('last-month', new Date(2026, 0, 10))).toEqual({
      start: '2025-12-01',
      end: '2025-12-31',
    })
  })
})

describe('isValidDateRange', () => {
  it('accepts a start date on or before the end date', () => {
    expect(isValidDateRange({ start: '2026-06-01', end: '2026-06-30' })).toBe(true)
    expect(isValidDateRange({ start: '2026-06-01', end: '2026-06-01' })).toBe(true)
  })

  it('rejects a start date after the end date', () => {
    expect(isValidDateRange({ start: '2026-07-01', end: '2026-06-01' })).toBe(false)
  })

  it('rejects malformed or impossible dates', () => {
    expect(isValidDateRange({ start: 'not-a-date', end: '2026-06-30' })).toBe(false)
    expect(isValidDateRange({ start: '2026-02-30', end: '2026-06-30' })).toBe(false)
    expect(isValidDateRange({ start: '', end: '' })).toBe(false)
  })
})

describe('filterTransactionsByRange', () => {
  it('keeps only transactions within the inclusive range', () => {
    const transactions = [
      buildTransaction({ id: 'before', date: '2026-05-31' }),
      buildTransaction({ id: 'start', date: '2026-06-01' }),
      buildTransaction({ id: 'inside', date: '2026-06-15' }),
      buildTransaction({ id: 'end', date: '2026-06-30' }),
      buildTransaction({ id: 'after', date: '2026-07-01' }),
    ]

    const filtered = filterTransactionsByRange(transactions, { start: '2026-06-01', end: '2026-06-30' })

    expect(filtered.map((t) => t.id)).toEqual(['start', 'inside', 'end'])
  })

  it('returns an empty array for an invalid range', () => {
    const transactions = [buildTransaction({ date: '2026-06-15' })]
    expect(filterTransactionsByRange(transactions, { start: '2026-07-01', end: '2026-06-01' })).toEqual([])
  })
})

describe('getReportSummary', () => {
  it('computes income, expenses, net and savings rate', () => {
    const transactions = [
      buildTransaction({ type: 'income', amount: 1000 }),
      buildTransaction({ type: 'expense', amount: 400 }),
    ]

    expect(getReportSummary(transactions)).toEqual({ income: 1000, expenses: 400, net: 600, savingsRate: 60 })
  })

  it('returns zeroed values for an empty period', () => {
    expect(getReportSummary([])).toEqual({ income: 0, expenses: 0, net: 0, savingsRate: 0 })
  })

  it('reports a zero savings rate instead of NaN or Infinity when income is zero', () => {
    const transactions = [buildTransaction({ type: 'expense', amount: 200 })]
    const summary = getReportSummary(transactions)

    expect(summary.net).toBe(-200)
    expect(summary.savingsRate).toBe(0)
    expect(Number.isFinite(summary.savingsRate)).toBe(true)
  })
})

describe('getMonthKeysInRange', () => {
  it('lists every month key between start and end inclusive', () => {
    expect(getMonthKeysInRange({ start: '2026-04-05', end: '2026-06-20' })).toEqual([
      '2026-04',
      '2026-05',
      '2026-06',
    ])
  })

  it('returns a single key for a single-month range', () => {
    expect(getMonthKeysInRange({ start: '2026-06-01', end: '2026-06-30' })).toEqual(['2026-06'])
  })

  it('returns an empty array for an invalid range', () => {
    expect(getMonthKeysInRange({ start: '2026-07-01', end: '2026-06-01' })).toEqual([])
  })
})

describe('getReportTrend', () => {
  it('buckets transactions by month across the range', () => {
    const transactions = [
      buildTransaction({ type: 'income', amount: 500, date: '2026-05-10' }),
      buildTransaction({ type: 'expense', amount: 100, date: '2026-05-20' }),
      buildTransaction({ type: 'expense', amount: 300, date: '2026-06-05' }),
    ]

    const trend = getReportTrend(transactions, { start: '2026-05-01', end: '2026-06-30' })

    expect(trend).toEqual([
      { key: '2026-05', label: 'May 2026', income: 500, expenses: 100 },
      { key: '2026-06', label: 'Jun 2026', income: 0, expenses: 300 },
    ])
  })

  it('returns an empty array for an invalid range', () => {
    expect(getReportTrend([], { start: '2026-07-01', end: '2026-06-01' })).toEqual([])
  })
})

describe('getReportBudgetComparison', () => {
  it('sums budgeted and actual amounts per category across the months in range', () => {
    const budgets = [
      buildBudget({ categoryId: 'food', month: '2026-05', limit: 300 }),
      buildBudget({ categoryId: 'food', month: '2026-06', limit: 400 }),
    ]
    const transactions = [
      buildTransaction({ categoryId: 'food', amount: 200, date: '2026-05-10' }),
      buildTransaction({ categoryId: 'food', amount: 150, date: '2026-06-10' }),
    ]

    const [item] = getReportBudgetComparison(budgets, transactions, { start: '2026-05-01', end: '2026-06-30' })

    expect(item).toMatchObject({
      categoryId: 'food',
      budgeted: 700,
      actual: 350,
      remaining: 350,
      percentage: 50,
    })
  })

  it('returns an empty array when there are no budgets for any month in range', () => {
    expect(getReportBudgetComparison([], [], { start: '2026-06-01', end: '2026-06-30' })).toEqual([])
  })

  it('sorts categories by percentage used, descending', () => {
    const budgets = [
      buildBudget({ categoryId: 'food', month: '2026-06', limit: 400 }),
      buildBudget({ categoryId: 'housing', month: '2026-06', limit: 400 }),
    ]
    const transactions = [
      buildTransaction({ categoryId: 'food', amount: 40, date: '2026-06-01' }),
      buildTransaction({ categoryId: 'housing', amount: 360, date: '2026-06-01' }),
    ]

    const items = getReportBudgetComparison(budgets, transactions, { start: '2026-06-01', end: '2026-06-30' })

    expect(items.map((item) => item.categoryId)).toEqual(['housing', 'food'])
  })
})
