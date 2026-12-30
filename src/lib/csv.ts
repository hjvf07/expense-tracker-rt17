import { getCategoryById } from '../data/categories'
import type { Transaction } from '../types'

const CSV_HEADERS = ['Date', 'Description', 'Type', 'Category', 'Amount']

function escapeCsvField(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function transactionsToCsv(transactions: Transaction[]): string {
  const rows = transactions.map((transaction) => {
    const category = getCategoryById(transaction.categoryId)
    return [
      transaction.date,
      transaction.description,
      transaction.type === 'income' ? 'Income' : 'Expense',
      category?.name ?? 'Uncategorized',
      transaction.amount.toFixed(2),
    ]
  })

  return [CSV_HEADERS, ...rows].map((row) => row.map(escapeCsvField).join(',')).join('\r\n')
}

export type ExportScope = 'all' | 'filtered'

export function buildCsvFilename(scope: ExportScope, date: Date = new Date()): string {
  const isoDate = date.toISOString().slice(0, 10)
  return `transactions-${scope}-${isoDate}.csv`
}

export function buildReportCsvFilename(start: string, end: string): string {
  return `transactions-report-${start}-to-${end}.csv`
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob(['﻿', content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
