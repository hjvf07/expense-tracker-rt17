import { describe, expect, it } from 'vitest'
import {
  DEFAULT_TRANSACTION_PREFERENCES,
  loadTransactionPreferences,
  saveTransactionPreferences,
  type TransactionPreferences,
} from './transactionPreferences'

const STORAGE_KEY = 'expense-tracker:transaction-preferences'

describe('loadTransactionPreferences', () => {
  it('returns the defaults when nothing has been saved yet', () => {
    expect(loadTransactionPreferences()).toEqual(DEFAULT_TRANSACTION_PREFERENCES)
  })

  it('round-trips a full set of saved preferences', () => {
    const saved: TransactionPreferences = {
      search: 'coffee',
      typeFilter: 'expense',
      categoryFilter: 'food',
      sortValue: 'amount-asc',
      datePreset: 'custom',
      customStart: '2026-01-01',
      customEnd: '2026-01-31',
      pageSize: 10,
    }

    saveTransactionPreferences(saved)

    expect(loadTransactionPreferences()).toEqual(saved)
  })

  it('returns the defaults when the stored value is corrupted JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not valid json')

    expect(loadTransactionPreferences()).toEqual(DEFAULT_TRANSACTION_PREFERENCES)
  })

  it('returns the defaults when the stored value is not an object', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify('just a string'))
    expect(loadTransactionPreferences()).toEqual(DEFAULT_TRANSACTION_PREFERENCES)

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([1, 2, 3]))
    expect(loadTransactionPreferences()).toEqual(DEFAULT_TRANSACTION_PREFERENCES)
  })

  it('falls back field-by-field when only some fields are invalid or outdated', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        search: 'rent',
        typeFilter: 'not-a-real-type',
        categoryFilter: 'deleted-category-id',
        sortValue: 'date-desc',
        datePreset: 'this-decade',
        customStart: 'not-a-date',
        customEnd: '2026-01-31',
        pageSize: 999,
      }),
    )

    expect(loadTransactionPreferences()).toEqual({
      search: 'rent',
      typeFilter: DEFAULT_TRANSACTION_PREFERENCES.typeFilter,
      categoryFilter: DEFAULT_TRANSACTION_PREFERENCES.categoryFilter,
      sortValue: 'date-desc',
      datePreset: DEFAULT_TRANSACTION_PREFERENCES.datePreset,
      customStart: DEFAULT_TRANSACTION_PREFERENCES.customStart,
      customEnd: '2026-01-31',
      pageSize: DEFAULT_TRANSACTION_PREFERENCES.pageSize,
    })
  })

  it('rejects a category filter that no longer maps to a real category', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ categoryFilter: 'archived-category' }))

    expect(loadTransactionPreferences().categoryFilter).toBe('all')
  })

  it('accepts a category filter that matches a real category id', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ categoryFilter: 'housing' }))

    expect(loadTransactionPreferences().categoryFilter).toBe('housing')
  })

  it('only accepts page sizes from the supported set', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ pageSize: 25 }))
    expect(loadTransactionPreferences().pageSize).toBe(25)

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ pageSize: 13 }))
    expect(loadTransactionPreferences().pageSize).toBe(DEFAULT_TRANSACTION_PREFERENCES.pageSize)
  })
})

describe('saveTransactionPreferences', () => {
  it('writes preferences to the dedicated storage key', () => {
    saveTransactionPreferences({ ...DEFAULT_TRANSACTION_PREFERENCES, search: 'groceries', pageSize: 50 })

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    expect(stored).toMatchObject({ search: 'groceries', pageSize: 50 })
  })
})
