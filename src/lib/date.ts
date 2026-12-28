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
