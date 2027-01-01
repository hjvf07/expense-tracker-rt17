import type { Transaction } from '../types'
export type GroupBy = 'none' | 'day' | 'month'

// Contiguous runs retain the exact sort order when dates are interleaved.
export function groupTransactions(transactions: Transaction[], mode: Exclude<GroupBy, 'none'>) {
  const groups: { key: string; transactions: Transaction[] }[] = []
  for (const transaction of transactions) {
    const key = transaction.date.slice(0, mode === 'month' ? 7 : 10)
    const last = groups[groups.length - 1]
    if (last?.key === key) last.transactions.push(transaction)
    else groups.push({ key, transactions: [transaction] })
  }
  return groups
}
export function groupLabel(key: string, mode: Exclude<GroupBy, 'none'>) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'long', ...(mode === 'day' ? { day: 'numeric' } as const : {}),
    timeZone: 'UTC',
  }).format(new Date(key + (key.length === 7 ? '-01T00:00:00Z' : 'T00:00:00Z')))
}
