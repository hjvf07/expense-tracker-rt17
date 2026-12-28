import { describe, expect, it } from 'vitest'
import { formatCurrency, formatPercent } from './format'

describe('formatCurrency', () => {
  it('formats positive amounts as USD with two decimals', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50')
  })

  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('$0.00')
  })
})

describe('formatPercent', () => {
  it('formats a number with one decimal place and a percent sign', () => {
    expect(formatPercent(42.567)).toBe('42.6%')
  })
})
