import { describe, expect, it } from 'vitest'
import { buildCsvFilename, transactionsToCsv } from './csv'
import { buildTransaction } from '../test/test-utils'

describe('transactionsToCsv', () => {
  it('writes a header row and one row per transaction', () => {
    const csv = transactionsToCsv([
      buildTransaction({
        description: 'Groceries',
        amount: 42.5,
        type: 'expense',
        categoryId: 'food',
        date: '2026-01-05',
      }),
    ])

    const lines = csv.split('\r\n')
    expect(lines[0]).toBe('Date,Description,Type,Category,Amount')
    expect(lines[1]).toBe('2026-01-05,Groceries,Expense,Food & Dining,42.50')
  })

  it('labels income transactions and resolves their category name', () => {
    const csv = transactionsToCsv([
      buildTransaction({ description: 'Paycheck', amount: 2500, type: 'income', categoryId: 'salary' }),
    ])

    expect(csv.split('\r\n')[1]).toBe('2026-06-15,Paycheck,Income,Salary,2500.00')
  })

  it('escapes fields containing commas, quotes and newlines', () => {
    const csv = transactionsToCsv([buildTransaction({ description: 'Rent, utilities "combo"\nmonthly' })])

    expect(csv.split('\r\n')[1]).toBe('2026-06-15,"Rent, utilities ""combo""\nmonthly",Expense,Food & Dining,50.00')
  })

  it('returns only the header row for an empty list', () => {
    expect(transactionsToCsv([])).toBe('Date,Description,Type,Category,Amount')
  })

  it('falls back to "Uncategorized" for an unknown category id', () => {
    const csv = transactionsToCsv([buildTransaction({ categoryId: 'not-a-real-category' })])

    expect(csv.split('\r\n')[1]).toBe('2026-06-15,Groceries,Expense,Uncategorized,50.00')
  })
})

describe('buildCsvFilename', () => {
  it('includes the export scope and an ISO date', () => {
    const date = new Date('2026-12-29T10:00:00.000Z')
    expect(buildCsvFilename('all', date)).toBe('transactions-all-2026-12-29.csv')
    expect(buildCsvFilename('filtered', date)).toBe('transactions-filtered-2026-12-29.csv')
  })
})
