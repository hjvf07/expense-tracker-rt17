import type { GroupBy } from './transactionGrouping'
import { readFromStorage, writeToStorage } from './storage'
import { PAGE_SIZE_OPTIONS, DEFAULT_PAGE_SIZE } from './pagination'
import { DATE_RANGE_PRESET_OPTIONS, parseISODate, type DateRangePreset } from './date'
import { getCategoryById } from '../data/categories'
import type { SortValue, TypeFilter } from '../components/transactions/TransactionFilters'

const PREFERENCES_STORAGE_KEY = 'expense-tracker:transaction-preferences'

export interface TransactionPreferences {
  search: string
  typeFilter: TypeFilter
  categoryFilter: string
  sortValue: SortValue
  datePreset: DateRangePreset
  customStart: string
  customEnd: string
  amountMin: string
  amountMax: string
  groupBy: GroupBy
  pageSize: number
}

export const DEFAULT_TRANSACTION_PREFERENCES: TransactionPreferences = {
  groupBy: 'none',
  search: '' ,
  typeFilter: 'all',
  categoryFilter: 'all',
  sortValue: 'date-desc',
  datePreset: 'all',
  customStart: '',
  customEnd: '',
  amountMin: '',
  amountMax: '',
  pageSize: DEFAULT_PAGE_SIZE,
}

const VALID_TYPE_FILTERS: TypeFilter[] = ['all', 'income', 'expense']
// Mirrors the options in TransactionFilters' SORT_OPTIONS — kept separate so
// this module doesn't import a runtime value out of a component file.
const VALID_SORT_VALUES: SortValue[] = ['date-desc', 'date-asc', 'amount-desc', 'amount-asc', 'description-asc']
const VALID_DATE_PRESETS = DATE_RANGE_PRESET_OPTIONS.map((option) => option.value)

function isValidCustomDate(value: unknown): value is string {
  return value === '' || (typeof value === 'string' && parseISODate(value) !== null)
}

function isValidCategoryFilter(value: unknown): value is string {
  return value === 'all' || (typeof value === 'string' && Boolean(getCategoryById(value)))
}

function isValidStoredAmountBound(value: unknown): value is string {
  if (typeof value !== 'string') return false
  if (value.trim() === '') return true
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0
}

/**
 * Validates each stored field independently against the current app's
 * allowed values, falling back to the default for any field that is
 * missing, malformed, or references something that no longer exists (e.g. a
 * deleted category) — so a partially outdated or corrupted record degrades
 * field-by-field instead of being discarded wholesale.
 */
export function loadTransactionPreferences(): TransactionPreferences {
  const stored = readFromStorage<Partial<TransactionPreferences> | null>(PREFERENCES_STORAGE_KEY, null)
  if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) {
    return { ...DEFAULT_TRANSACTION_PREFERENCES }
  }

  const preferences = { ...DEFAULT_TRANSACTION_PREFERENCES }

  if (typeof stored.search === 'string') preferences.search = stored.search
  if (VALID_TYPE_FILTERS.includes(stored.typeFilter as TypeFilter)) {
    preferences.typeFilter = stored.typeFilter as TypeFilter
  }
  if (isValidCategoryFilter(stored.categoryFilter)) preferences.categoryFilter = stored.categoryFilter as string
  if (VALID_SORT_VALUES.includes(stored.sortValue as SortValue)) preferences.sortValue = stored.sortValue as SortValue
  if (VALID_DATE_PRESETS.includes(stored.datePreset as DateRangePreset)) {
    preferences.datePreset = stored.datePreset as DateRangePreset
  }
  if (isValidCustomDate(stored.customStart)) preferences.customStart = stored.customStart
  if (isValidCustomDate(stored.customEnd)) preferences.customEnd = stored.customEnd
  if (isValidStoredAmountBound(stored.amountMin)) preferences.amountMin = stored.amountMin
  if (isValidStoredAmountBound(stored.amountMax)) preferences.amountMax = stored.amountMax
  if (typeof stored.pageSize === 'number' && (PAGE_SIZE_OPTIONS as readonly number[]).includes(stored.pageSize)) {
    preferences.pageSize = stored.pageSize
  }

  if (['none', 'day', 'month'].includes(stored.groupBy as string)) preferences.groupBy = stored.groupBy as GroupBy
  return preferences
}

export function saveTransactionPreferences(preferences: TransactionPreferences): void {
  writeToStorage(PREFERENCES_STORAGE_KEY, preferences)
}
