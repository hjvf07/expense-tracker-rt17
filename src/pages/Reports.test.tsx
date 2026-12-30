import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Reports } from './Reports'
import { renderWithProviders, buildBudget, buildTransaction } from '../test/test-utils'
import { monthKey } from '../lib/date'
import { getPresetRange } from '../lib/reports'

const now = new Date()
const CURRENT_MONTH = monthKey(now)
const THIS_MONTH_RANGE = getPresetRange('this-month', now)
const LAST_MONTH_RANGE = getPresetRange('last-month', now)

function mockDownload() {
  const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:mock-url')
  const revokeObjectURL = vi.fn()
  window.URL.createObjectURL = createObjectURL
  window.URL.revokeObjectURL = revokeObjectURL
  const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  return { createObjectURL, revokeObjectURL, clickSpy }
}

function getStatValue(label: string): string | null | undefined {
  return screen.getByText(label).nextElementSibling?.textContent
}

async function readBlobText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(blob)
  })
}

describe('Reports page', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows totals for the default "This month" period, excluding other months', () => {
    renderWithProviders(<Reports />, {
      initialTransactions: [
        buildTransaction({ id: '1', type: 'income', amount: 2000, date: THIS_MONTH_RANGE.start }),
        buildTransaction({ id: '2', type: 'expense', amount: 500, date: THIS_MONTH_RANGE.start }),
        buildTransaction({ id: '3', type: 'expense', amount: 999, date: LAST_MONTH_RANGE.end }),
      ],
    })

    expect(getStatValue('Total income')).toBe('$2,000.00')
    expect(getStatValue('Total expenses')).toBe('$500.00')
    expect(getStatValue('Net savings')).toBe('$1,500.00')
    expect(getStatValue('Savings rate')).toBe('75.0%')
  })

  it('shows zeroed totals and empty states when the period has no transactions', () => {
    renderWithProviders(<Reports />, { initialTransactions: [] })

    expect(screen.getAllByText('$0.00').length).toBeGreaterThan(0)
    expect(screen.getByText('0.0%')).toBeInTheDocument()
    expect(screen.getByText(/no expenses in this period/i)).toBeInTheDocument()
    expect(screen.getByText(/no budgets for this period/i)).toBeInTheDocument()
  })

  it('does not show NaN or Infinity for the savings rate when income is zero', () => {
    renderWithProviders(<Reports />, {
      initialTransactions: [buildTransaction({ type: 'expense', amount: 200, date: THIS_MONTH_RANGE.start })],
    })

    expect(screen.queryByText(/NaN/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Infinity/i)).not.toBeInTheDocument()
    expect(screen.getByText('0.0%')).toBeInTheDocument()
  })

  it('switches to a custom range and filters transactions accordingly', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Reports />, {
      initialTransactions: [
        buildTransaction({ id: '1', type: 'income', amount: 1000, date: LAST_MONTH_RANGE.start }),
        buildTransaction({ id: '2', type: 'expense', amount: 200, date: THIS_MONTH_RANGE.start }),
      ],
    })

    await user.selectOptions(screen.getByLabelText(/report period/i), 'custom')
    fireEvent.change(screen.getByLabelText(/start date/i), { target: { value: LAST_MONTH_RANGE.start } })
    fireEvent.change(screen.getByLabelText(/end date/i), { target: { value: LAST_MONTH_RANGE.end } })

    expect(getStatValue('Total income')).toBe('$1,000.00')
    expect(screen.getByText('Export CSV (1)')).toBeInTheDocument()
  })

  it('shows a validation message and empty state for an invalid custom range', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Reports />, { initialTransactions: [] })

    await user.selectOptions(screen.getByLabelText(/report period/i), 'custom')
    fireEvent.change(screen.getByLabelText(/start date/i), { target: { value: THIS_MONTH_RANGE.end } })
    fireEvent.change(screen.getByLabelText(/end date/i), { target: { value: THIS_MONTH_RANGE.start } })

    expect(screen.getByText(/start date must be on or before the end date/i)).toBeInTheDocument()
    expect(screen.getByText(/invalid date range/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /export csv/i })).toBeDisabled()
  })

  it('shows budget vs. actual totals for categories budgeted in the period', () => {
    renderWithProviders(<Reports />, {
      initialTransactions: [
        buildTransaction({ categoryId: 'food', amount: 150, date: `${CURRENT_MONTH}-05` }),
      ],
      initialBudgets: [buildBudget({ categoryId: 'food', month: CURRENT_MONTH, limit: 400 })],
    })

    const comparisonCard = screen.getByText('Budgeted vs. actual').parentElement as HTMLElement
    expect(within(comparisonCard).getByText('Food & Dining')).toBeInTheDocument()
    expect(within(comparisonCard).getByText(/of \$400\.00/)).toBeInTheDocument()
  })

  describe('CSV export', () => {
    it('exports only the transactions within the selected period', async () => {
      const { createObjectURL, clickSpy } = mockDownload()
      renderWithProviders(<Reports />, {
        initialTransactions: [
          buildTransaction({ id: '1', description: 'In range', date: THIS_MONTH_RANGE.start }),
          buildTransaction({ id: '2', description: 'Out of range', date: LAST_MONTH_RANGE.end }),
        ],
      })

      fireEvent.click(screen.getByRole('button', { name: /export csv/i }))

      expect(createObjectURL).toHaveBeenCalledTimes(1)
      expect(clickSpy).toHaveBeenCalledTimes(1)

      const blob = createObjectURL.mock.calls[0][0] as Blob
      const text = await readBlobText(blob)
      expect(text).toContain('In range')
      expect(text).not.toContain('Out of range')
    })

    it('disables export when there is nothing to export', () => {
      mockDownload()
      renderWithProviders(<Reports />, { initialTransactions: [] })

      expect(screen.getByRole('button', { name: /export csv/i })).toBeDisabled()
    })
  })
})
