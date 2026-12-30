import { describe, expect, it } from 'vitest'
import { endOfMonth, endOfYear, parseISODate, startOfYear, toISODate } from './date'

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
