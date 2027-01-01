/** Inclusive amount range. `null` on either end means that end is unbounded. */
export interface AmountRange {
  min: number | null
  max: number | null
}

function parseAmountBound(raw: string): number | null {
  const trimmed = raw.trim()
  if (trimmed === '') return null
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

/**
 * A bound is invalid if it's non-blank but doesn't parse to a finite,
 * non-negative number (amounts are never negative). A range with two valid
 * bounds is invalid only when the minimum is greater than the maximum.
 */
export function isValidAmountRange(minInput: string, maxInput: string): boolean {
  const minBlank = minInput.trim() === ''
  const maxBlank = maxInput.trim() === ''
  const min = minBlank ? null : Number(minInput)
  const max = maxBlank ? null : Number(maxInput)

  if (!minBlank && (!Number.isFinite(min) || (min as number) < 0)) return false
  if (!maxBlank && (!Number.isFinite(max) || (max as number) < 0)) return false
  if (min !== null && max !== null && min > max) return false
  return true
}

/**
 * Resolves the raw min/max inputs to the range the transaction list is
 * actually filtered against. An invalid range degrades to "no amount
 * filter" rather than hiding every transaction — the inline warning in
 * AmountRangeFilter tells the user why.
 */
export function resolveAmountRange(minInput: string, maxInput: string): AmountRange {
  if (!isValidAmountRange(minInput, maxInput)) return { min: null, max: null }
  return { min: parseAmountBound(minInput), max: parseAmountBound(maxInput) }
}

/** Inclusive membership check against a transaction's absolute amount. */
export function isAmountWithinRange(amount: number, range: AmountRange): boolean {
  const absAmount = Math.abs(amount)
  if (range.min !== null && absAmount < range.min) return false
  if (range.max !== null && absAmount > range.max) return false
  return true
}
