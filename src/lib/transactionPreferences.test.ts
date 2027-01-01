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
      groupBy: 'month',
      search: 'coffee',
      typeFilter: 'expense',
      categoryFilter: 'food',
      sortValue: 'amount-asc',
      datePreset: 'custom',
      customStart: '2026-01-01',
      customEnd: '2026-01-31',
      amountMin: '10',
      amountMax: '500',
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
        amountMin: '-5',
        amountMax: '500',
        pageSize: 999,
      }),
    )

    expect(loadTransactionPreferences()).toEqual({
      groupBy: 'none',
      search: 'rent',
      typeFilter: DEFAULT_TRANSACTION_PREFERENCES.typeFilter,
      categoryFilter: DEFAULT_TRANSACTION_PREFERENCES.categoryFilter,
      sortValue: 'date-desc',
      datePreset: DEFAULT_TRANSACTION_PREFERENCES.datePreset,
      customStart: DEFAULT_TRANSACTION_PREFERENCES.customStart,
      customEnd: '2026-01-31',
      amountMin: DEFAULT_TRANSACTION_PREFERENCES.amountMin,
      amountMax: '500',
      pageSize: DEFAULT_TRANSACTION_PREFERENCES.pageSize,
    })
  })

  it('rejects a non-numeric or negative stored amount bound', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ amountMin: 'abc', amountMax: '-10' }))

    const loaded = loadTransactionPreferences()
    expect(loaded.amountMin).toBe(DEFAULT_TRANSACTION_PREFERENCES.amountMin)
    expect(loaded.amountMax).toBe(DEFAULT_TRANSACTION_PREFERENCES.amountMax)
  })

  it('accepts valid stored amount bounds, including a blank bound', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ amountMin: '25', amountMax: '' }))

    const loaded = loadTransactionPreferences()
    expect(loaded.amountMin).toBe('25')
    expect(loaded.amountMax).toBe('')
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
