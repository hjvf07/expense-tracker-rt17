export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addMonths(d: Date, amount: number): Date {
  const result = new Date(d.getFullYear(), d.getMonth() + amount, 1)
  return result
}

export function addDays(d: Date, amount: number): Date {
  const result = new Date(d)
  result.setDate(result.getDate() + amount)
  return result
}

export function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

export function endOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0)
}

export function startOfYear(d: Date): Date {
  return new Date(d.getFullYear(), 0, 1)
}

export function endOfYear(d: Date): Date {
  return new Date(d.getFullYear(), 11, 31)
}

export function parseISODate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  const isValid = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  return isValid ? date : null
}

export function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function monthLabel(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export function lastNMonths(n: number, from: Date = new Date()): Date[] {
  const months: Date[] = []
  for (let i = n - 1; i >= 0; i--) {
    months.push(addMonths(startOfMonth(from), -i))
  }
  return months
}

export function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export type DateRangePreset = 'all' | 'this-month' | 'last-month' | 'last-3-months' | 'this-year' | 'custom'

/** Inclusive date range. `null` on either end means that end is unbounded. */
export interface DateRange {
  start: string | null
  end: string | null
}

export const DATE_RANGE_PRESET_OPTIONS: { value: DateRangePreset; label: string }[] = [
  { value: 'all', label: 'All time' },
  { value: 'this-month', label: 'This month' },
  { value: 'last-month', label: 'Last month' },
  { value: 'last-3-months', label: 'Last 3 months' },
  { value: 'this-year', label: 'This year' },
  { value: 'custom', label: 'Custom range' },
]

/**
 * Computes the inclusive ISO date bounds for every preset except `custom`,
 * whose bounds come from user input instead. Calling it with `custom`
 * returns an unbounded range as a safe default.
 */
export function getPresetDateRange(preset: DateRangePreset, now: Date = new Date()): DateRange {
  switch (preset) {
    case 'all':
    case 'custom':
      return { start: null, end: null }
    case 'this-month':
      return { start: toISODate(startOfMonth(now)), end: toISODate(endOfMonth(now)) }
    case 'last-month': {
      const lastMonth = addMonths(now, -1)
      return { start: toISODate(startOfMonth(lastMonth)), end: toISODate(endOfMonth(lastMonth)) }
    }
    case 'last-3-months':
      return { start: toISODate(addMonths(startOfMonth(now), -2)), end: toISODate(endOfMonth(now)) }
    case 'this-year':
      return { start: toISODate(startOfYear(now)), end: toISODate(endOfYear(now)) }
  }
}

/** A range is invalid only when both ends are set and start comes after end. */
export function isValidDateRange(range: DateRange): boolean {
  if (range.start && range.end) return range.start <= range.end
  return true
}

/** Inclusive membership check against ISO (`yyyy-mm-dd`) date strings. */
export function isDateWithinRange(dateIso: string, range: DateRange): boolean {
  if (range.start && dateIso < range.start) return false
  if (range.end && dateIso > range.end) return false
  return true
}
