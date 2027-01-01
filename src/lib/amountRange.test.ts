import { describe, expect, it } from 'vitest'
import { isAmountWithinRange, isValidAmountRange, resolveAmountRange } from './amountRange'

describe('isValidAmountRange', () => {
  it('treats two blank bounds as valid', () => {
    expect(isValidAmountRange('', '')).toBe(true)
  })

  it('treats a min-only or max-only bound as valid', () => {
    expect(isValidAmountRange('10', '')).toBe(true)
    expect(isValidAmountRange('', '50')).toBe(true)
  })

  it('treats a valid combined range as valid', () => {
    expect(isValidAmountRange('10', '50')).toBe(true)
    expect(isValidAmountRange('10', '10')).toBe(true)
  })

  it('rejects a negative min or max', () => {
    expect(isValidAmountRange('-5', '')).toBe(false)
    expect(isValidAmountRange('', '-5')).toBe(false)
  })

  it('rejects a non-numeric bound', () => {
    expect(isValidAmountRange('abc', '')).toBe(false)
    expect(isValidAmountRange('', 'xyz')).toBe(false)
  })

  it('rejects a reversed range where min is greater than max', () => {
    expect(isValidAmountRange('50', '10')).toBe(false)
  })
})

describe('resolveAmountRange', () => {
  it('resolves blank bounds to an unbounded range', () => {
    expect(resolveAmountRange('', '')).toEqual({ min: null, max: null })
  })

  it('resolves a valid range to parsed numbers', () => {
    expect(resolveAmountRange('10', '50')).toEqual({ min: 10, max: 50 })
  })

  it('degrades an invalid (reversed) range to unbounded', () => {
    expect(resolveAmountRange('50', '10')).toEqual({ min: null, max: null })
  })

  it('degrades an invalid (negative) range to unbounded', () => {
    expect(resolveAmountRange('-5', '50')).toEqual({ min: null, max: null })
  })
})

describe('isAmountWithinRange', () => {
  it('is always within an unbounded range', () => {
    expect(isAmountWithinRange(0, { min: null, max: null })).toBe(true)
    expect(isAmountWithinRange(1000, { min: null, max: null })).toBe(true)
  })

  it('includes the lower and upper bounds (inclusive)', () => {
    expect(isAmountWithinRange(10, { min: 10, max: 50 })).toBe(true)
    expect(isAmountWithinRange(50, { min: 10, max: 50 })).toBe(true)
  })

  it('excludes amounts just outside the bounds', () => {
    expect(isAmountWithinRange(9.99, { min: 10, max: 50 })).toBe(false)
    expect(isAmountWithinRange(50.01, { min: 10, max: 50 })).toBe(false)
  })

  it('supports a min-only range', () => {
    expect(isAmountWithinRange(5, { min: 10, max: null })).toBe(false)
    expect(isAmountWithinRange(10, { min: 10, max: null })).toBe(true)
    expect(isAmountWithinRange(1000, { min: 10, max: null })).toBe(true)
  })

  it('supports a max-only range', () => {
    expect(isAmountWithinRange(1000, { min: null, max: 50 })).toBe(false)
    expect(isAmountWithinRange(50, { min: null, max: 50 })).toBe(true)
    expect(isAmountWithinRange(0, { min: null, max: 50 })).toBe(true)
  })

  it('compares against the absolute value, consistently for income and expenses', () => {
    expect(isAmountWithinRange(-30, { min: 10, max: 50 })).toBe(true)
    expect(isAmountWithinRange(30, { min: 10, max: 50 })).toBe(true)
  })
})
