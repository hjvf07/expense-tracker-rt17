import { describe, expect, it } from 'vitest'
import {
  endOfMonth,
  endOfYear,
  getPresetDateRange,
  isDateWithinRange,
  isValidDateRange,
  parseISODate,
  startOfYear,
  toISODate,
} from './date'

describe('endOfMonth', () => {
  it('returns the last day of the given month', () => {
    expect(toISODate(endOfMonth(new Date(2026, 1, 10)))).toBe('2026-02-28')
    expect(toISODate(endOfMonth(new Date(2026, 5, 1)))).toBe('2026-06-30')
  })

  it('handles leap years', () => {
    expect(toISODate(endOfMonth(new Date(2028, 1, 1)))).toBe('2028-02-29')
  })
})

describe('startOfYear and endOfYear', () => {
  it('return the first and last day of the given year', () => {
    expect(toISODate(startOfYear(new Date(2026, 5, 15)))).toBe('2026-01-01')
    expect(toISODate(endOfYear(new Date(2026, 5, 15)))).toBe('2026-12-31')
  })
})

describe('parseISODate', () => {
  it('parses a well-formed date', () => {
    const date = parseISODate('2026-06-15')
    expect(date).not.toBeNull()
    expect(toISODate(date!)).toBe('2026-06-15')
  })

  it('returns null for malformed input', () => {
    expect(parseISODate('')).toBeNull()
    expect(parseISODate('06/15/2026')).toBeNull()
    expect(parseISODate('not-a-date')).toBeNull()
  })

  it('returns null for a calendar date that does not exist', () => {
    expect(parseISODate('2026-02-30')).toBeNull()
    expect(parseISODate('2026-13-01')).toBeNull()
  })
})

describe('getPresetDateRange', () => {
  const NOW = new Date(2026, 5, 15) // 2026-06-15 (local, no timezone ambiguity)

  it('returns an unbounded range for "all"', () => {
    expect(getPresetDateRange('all', NOW)).toEqual({ start: null, end: null })
  })

  it('returns an unbounded range for "custom" (callers supply their own bounds)', () => {
    expect(getPresetDateRange('custom', NOW)).toEqual({ start: null, end: null })
  })

  it('"this-month" spans the full current calendar month', () => {
    expect(getPresetDateRange('this-month', NOW)).toEqual({ start: '2026-06-01', end: '2026-06-30' })
  })

  it('"last-month" spans the full previous calendar month', () => {
    expect(getPresetDateRange('last-month', NOW)).toEqual({ start: '2026-05-01', end: '2026-05-31' })
  })

  it('"last-month" rolls back across a year boundary', () => {
    expect(getPresetDateRange('last-month', new Date(2026, 0, 15))).toEqual({
      start: '2025-12-01',
      end: '2025-12-31',
    })
  })

  it('"last-3-months" spans the current month and the two before it', () => {
    expect(getPresetDateRange('last-3-months', NOW)).toEqual({ start: '2026-04-01', end: '2026-06-30' })
  })

  it('"this-year" spans the full current calendar year', () => {
    expect(getPresetDateRange('this-year', NOW)).toEqual({ start: '2026-01-01', end: '2026-12-31' })
  })
})

describe('isValidDateRange', () => {
  it('is valid when either end is unbounded', () => {
    expect(isValidDateRange({ start: null, end: null })).toBe(true)
    expect(isValidDateRange({ start: '2026-06-01', end: null })).toBe(true)
    expect(isValidDateRange({ start: null, end: '2026-06-30' })).toBe(true)
  })

  it('is valid when start is on or before end', () => {
    expect(isValidDateRange({ start: '2026-06-01', end: '2026-06-30' })).toBe(true)
    expect(isValidDateRange({ start: '2026-06-15', end: '2026-06-15' })).toBe(true)
  })

  it('is invalid when start comes after end', () => {
    expect(isValidDateRange({ start: '2026-06-30', end: '2026-06-01' })).toBe(false)
  })
})

describe('isDateWithinRange', () => {
  const range = { start: '2026-06-01', end: '2026-06-30' }

  it('includes the exact boundary dates (inclusive)', () => {
    expect(isDateWithinRange('2026-06-01', range)).toBe(true)
    expect(isDateWithinRange('2026-06-30', range)).toBe(true)
  })

  it('excludes dates just outside either boundary', () => {
    expect(isDateWithinRange('2026-05-31', range)).toBe(false)
    expect(isDateWithinRange('2026-07-01', range)).toBe(false)
  })

  it('treats an unbounded range as matching everything', () => {
    expect(isDateWithinRange('1999-01-01', { start: null, end: null })).toBe(true)
  })

  it('treats a one-sided range as an open bound on the other side', () => {
    expect(isDateWithinRange('2000-01-01', { start: null, end: '2026-06-30' })).toBe(true)
    expect(isDateWithinRange('2099-01-01', { start: null, end: '2026-06-30' })).toBe(false)
    expect(isDateWithinRange('2099-01-01', { start: '2026-06-01', end: null })).toBe(true)
  })
})
