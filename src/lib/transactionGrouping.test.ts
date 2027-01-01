import { describe, expect, it } from 'vitest'
import { groupTransactions, groupLabel } from './transactionGrouping'
import { buildTransaction } from '../test/test-utils'
import { loadTransactionPreferences } from './transactionPreferences'

describe('date grouping', () => {
  const rows = ['2026-01-02', '2026-01-03', '2026-02-01'].map(date => buildTransaction({ date }))
  it('groups days and months without changing input order', () => {
    expect(groupTransactions(rows, 'day')).toHaveLength(3)
    expect(groupTransactions(rows, 'month').map(g => g.transactions.length)).toEqual([2, 1])
    const interleaved = [rows[0], rows[2], rows[1]]
    expect(groupTransactions(interleaved, 'month').flatMap(g => g.transactions)).toEqual(interleaved)
    expect(groupLabel('2026-01', 'month')).toBe('January 2026')
    expect(groupLabel('2026-01-02', 'day')).toBe('January 2, 2026')
  })
  it.each([undefined, null, 'year', 3, {}, 'DAY'])('defaults outdated grouping %j independently', groupBy => {
    localStorage.setItem('expense-tracker:transaction-preferences', JSON.stringify({ groupBy, search: 'kept' }))
    expect(loadTransactionPreferences()).toMatchObject({ groupBy: 'none', search: 'kept' })
  })
})
