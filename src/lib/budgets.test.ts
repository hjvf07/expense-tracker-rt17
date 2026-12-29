import { describe, expect, it } from 'vitest'
import { getBudgetOverview, getBudgetProgress, getBudgetStatus } from './budgets'
import { buildBudget, buildTransaction } from '../test/test-utils'

describe('getBudgetStatus', () => {
  it('is on-track below the warning threshold', () => {
    expect(getBudgetStatus(0)).toBe('on-track')
    expect(getBudgetStatus(79.9)).toBe('on-track')
  })

  it('is warning between 80% and 100%', () => {
    expect(getBudgetStatus(80)).toBe('warning')
    expect(getBudgetStatus(99.9)).toBe('warning')
  })

  it('is exceeded at or above 100%', () => {
    expect(getBudgetStatus(100)).toBe('exceeded')
    expect(getBudgetStatus(150)).toBe('exceeded')
  })
})

describe('getBudgetProgress', () => {
  it('sums only matching expense transactions for the given month', () => {
    const budgets = [buildBudget({ id: 'b1', categoryId: 'food', month: '2026-06', limit: 400 })]
    const transactions = [
      buildTransaction({ categoryId: 'food', amount: 100, date: '2026-06-05', type: 'expense' }),
      buildTransaction({ categoryId: 'food', amount: 50, date: '2026-06-20', type: 'expense' }),
      buildTransaction({ categoryId: 'food', amount: 999, date: '2026-05-20', type: 'expense' }),
      buildTransaction({ categoryId: 'housing', amount: 999, date: '2026-06-10', type: 'expense' }),
      buildTransaction({ categoryId: 'food', amount: 999, date: '2026-06-10', type: 'income' }),
    ]

    const [progress] = getBudgetProgress(budgets, transactions, '2026-06')

    expect(progress).toMatchObject({
      categoryId: 'food',
      limit: 400,
      spent: 150,
      remaining: 250,
      percentage: 37.5,
      status: 'on-track',
    })
  })

  it('ignores budgets from other months', () => {
    const budgets = [
      buildBudget({ categoryId: 'food', month: '2026-05' }),
      buildBudget({ categoryId: 'housing', month: '2026-06' }),
    ]

    const progress = getBudgetProgress(budgets, [], '2026-06')

    expect(progress).toHaveLength(1)
    expect(progress[0].categoryId).toBe('housing')
  })

  it('reports warning and exceeded statuses once thresholds are crossed', () => {
    const budgets = [
      buildBudget({ id: 'warn', categoryId: 'food', month: '2026-06', limit: 100 }),
      buildBudget({ id: 'over', categoryId: 'housing', month: '2026-06', limit: 100 }),
    ]
    const transactions = [
      buildTransaction({ categoryId: 'food', amount: 85, date: '2026-06-01' }),
      buildTransaction({ categoryId: 'housing', amount: 130, date: '2026-06-01' }),
    ]

    const progress = getBudgetProgress(budgets, transactions, '2026-06')
    const food = progress.find((item) => item.categoryId === 'food')
    const housing = progress.find((item) => item.categoryId === 'housing')

    expect(food?.status).toBe('warning')
    expect(housing?.status).toBe('exceeded')
    expect(housing?.remaining).toBe(-30)
  })

  it('sorts by percentage used, descending', () => {
    const budgets = [
      buildBudget({ id: 'low', categoryId: 'food', month: '2026-06', limit: 400 }),
      buildBudget({ id: 'high', categoryId: 'housing', month: '2026-06', limit: 400 }),
    ]
    const transactions = [
      buildTransaction({ categoryId: 'food', amount: 40, date: '2026-06-01' }),
      buildTransaction({ categoryId: 'housing', amount: 360, date: '2026-06-01' }),
    ]

    const progress = getBudgetProgress(budgets, transactions, '2026-06')

    expect(progress.map((item) => item.categoryId)).toEqual(['housing', 'food'])
  })

  it('treats a zero-limit budget with no spending as 0%', () => {
    const budgets = [buildBudget({ categoryId: 'food', month: '2026-06', limit: 0 })]

    const [progress] = getBudgetProgress(budgets, [], '2026-06')

    expect(progress.percentage).toBe(0)
    expect(progress.status).toBe('on-track')
  })

  it('treats a zero-limit budget with any spending as fully exceeded', () => {
    const budgets = [buildBudget({ categoryId: 'food', month: '2026-06', limit: 0 })]
    const transactions = [buildTransaction({ categoryId: 'food', amount: 10, date: '2026-06-01' })]

    const [progress] = getBudgetProgress(budgets, transactions, '2026-06')

    expect(progress.percentage).toBe(100)
    expect(progress.status).toBe('exceeded')
  })
})

describe('getBudgetOverview', () => {
  it('aggregates totals and status counts across progress items', () => {
    const budgets = [
      buildBudget({ id: 'a', categoryId: 'food', month: '2026-06', limit: 100 }),
      buildBudget({ id: 'b', categoryId: 'housing', month: '2026-06', limit: 200 }),
    ]
    const transactions = [
      buildTransaction({ categoryId: 'food', amount: 90, date: '2026-06-01' }),
      buildTransaction({ categoryId: 'housing', amount: 250, date: '2026-06-01' }),
    ]

    const progress = getBudgetProgress(budgets, transactions, '2026-06')
    const overview = getBudgetOverview(progress)

    expect(overview.totalBudgeted).toBe(300)
    expect(overview.totalSpent).toBe(340)
    expect(overview.totalRemaining).toBe(-40)
    expect(overview.warningCount).toBe(1)
    expect(overview.exceededCount).toBe(1)
    expect(overview.trackedCount).toBe(2)
  })

  it('returns zeroed values for an empty list', () => {
    expect(getBudgetOverview([])).toEqual({
      totalBudgeted: 0,
      totalSpent: 0,
      totalRemaining: 0,
      percentage: 0,
      trackedCount: 0,
      warningCount: 0,
      exceededCount: 0,
    })
  })
})
