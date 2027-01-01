import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Transactions } from './Transactions'
import { renderWithProviders, buildTransaction } from '../test/test-utils'
import {
  addDays,
  addMonths,
  getPresetDateRange,
  isDateWithinRange,
  startOfMonth,
  startOfYear,
  toISODate,
} from '../lib/date'
import { getTotals } from '../lib/stats'
import { formatCurrency } from '../lib/format'

function mockDownload() {
  const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:mock-url')
  const revokeObjectURL = vi.fn()
  window.URL.createObjectURL = createObjectURL
  window.URL.revokeObjectURL = revokeObjectURL
  const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  return { createObjectURL, revokeObjectURL, clickSpy }
}

async function readBlobText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(blob)
  })
}

describe('Transactions page', () => {
  it('renders seeded transactions', () => {
    renderWithProviders(<Transactions />, {
      initialTransactions: [
        buildTransaction({ id: '1', description: 'Weekly groceries', amount: 80 }),
        buildTransaction({ id: '2', description: 'Movie night', amount: 20, categoryId: 'entertainment' }),
      ],
    })

    expect(screen.getByText('Weekly groceries')).toBeInTheDocument()
    expect(screen.getByText('Movie night')).toBeInTheDocument()
  })

  it('shows an empty state when there are no transactions', () => {
    renderWithProviders(<Transactions />, { initialTransactions: [] })

    expect(screen.getByText(/no transactions yet/i)).toBeInTheDocument()
  })

  it('filters transactions by search text', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, {
      initialTransactions: [
        buildTransaction({ id: '1', description: 'Weekly groceries' }),
        buildTransaction({ id: '2', description: 'Movie night' }),
      ],
    })

    await user.type(screen.getByLabelText(/search transactions/i), 'movie')

    expect(screen.queryByText('Weekly groceries')).not.toBeInTheDocument()
    expect(screen.getByText('Movie night')).toBeInTheDocument()
  })

  it('adds a new transaction through the form', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, { initialTransactions: [] })

    await user.click(screen.getByRole('button', { name: /add transaction/i }))

    const dialog = screen.getByRole('dialog')
    await user.type(within(dialog).getByLabelText(/amount/i), '25')
    await user.selectOptions(within(dialog).getByLabelText(/category/i), 'food')
    await user.type(within(dialog).getByLabelText(/description/i), 'Coffee shop')
    await user.click(within(dialog).getByRole('button', { name: /add transaction/i }))

    expect(await screen.findByText('Coffee shop')).toBeInTheDocument()
  })

  describe('duplicating a transaction', () => {
    it('opens the form prefilled from the source transaction, labelled as a duplicate', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: '1', description: 'Weekly groceries', amount: 80, date: '2026-01-10' }),
        ],
      })

      await user.click(screen.getByRole('button', { name: /duplicate weekly groceries/i }))

      const dialog = screen.getByRole('dialog')
      expect(within(dialog).getByRole('heading', { name: /duplicate transaction/i })).toBeInTheDocument()
      expect(within(dialog).getByLabelText<HTMLInputElement>(/amount/i).value).toBe('80')
      expect(within(dialog).getByLabelText<HTMLInputElement>(/description/i).value).toBe('Weekly groceries')
      expect(within(dialog).getByLabelText<HTMLInputElement>(/date/i).value).toBe('2026-01-10')
    })

    it('creates a new transaction with a unique id on save, leaving the original untouched', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: '1', description: 'Weekly groceries', amount: 80, date: '2026-01-10' }),
        ],
      })

      await user.click(screen.getByRole('button', { name: /duplicate weekly groceries/i }))

      const dialog = screen.getByRole('dialog')
      await user.clear(within(dialog).getByLabelText(/description/i))
      await user.type(within(dialog).getByLabelText(/description/i), 'Weekly groceries (copy)')
      await user.click(within(dialog).getByRole('button', { name: /add transaction/i }))

      expect(await screen.findByText('Weekly groceries (copy)')).toBeInTheDocument()
      // Original is preserved, unmodified, alongside the new duplicate.
      expect(screen.getByText('Weekly groceries')).toBeInTheDocument()
      expect(screen.getAllByText(/weekly groceries/i)).toHaveLength(2)
    })

    it('leaves data unchanged when duplication is cancelled', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: '1', description: 'Weekly groceries', amount: 80, date: '2026-01-10' }),
        ],
      })

      await user.click(screen.getByRole('button', { name: /duplicate weekly groceries/i }))

      const dialog = screen.getByRole('dialog')
      await user.clear(within(dialog).getByLabelText(/description/i))
      await user.type(within(dialog).getByLabelText(/description/i), 'Should not be saved')
      await user.click(within(dialog).getByRole('button', { name: /cancel/i }))

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.queryByText('Should not be saved')).not.toBeInTheDocument()
      expect(screen.getAllByText('Weekly groceries')).toHaveLength(1)
    })

    it('does not modify the original transaction when editing it after a duplicate was created', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: '1', description: 'Weekly groceries', amount: 80, date: '2026-01-10' }),
        ],
      })

      await user.click(screen.getByRole('button', { name: /duplicate weekly groceries/i }))
      let dialog = screen.getByRole('dialog')
      await user.clear(within(dialog).getByLabelText(/description/i))
      await user.type(within(dialog).getByLabelText(/description/i), 'Weekly groceries (copy)')
      await user.click(within(dialog).getByRole('button', { name: /add transaction/i }))

      expect(await screen.findByText('Weekly groceries (copy)')).toBeInTheDocument()
      expect(screen.getByText('Weekly groceries')).toBeInTheDocument()

      // Editing the original afterwards must still behave as an edit (update), not a duplicate.
      await user.click(screen.getByRole('button', { name: /^edit weekly groceries$/i }))
      dialog = screen.getByRole('dialog')
      expect(within(dialog).getByRole('heading', { name: /^edit transaction$/i })).toBeInTheDocument()
      await user.clear(within(dialog).getByLabelText(/description/i))
      await user.type(within(dialog).getByLabelText(/description/i), 'Weekly groceries (edited)')
      await user.click(within(dialog).getByRole('button', { name: /save changes/i }))

      expect(await screen.findByText('Weekly groceries (edited)')).toBeInTheDocument()
      expect(screen.queryByText('Weekly groceries')).not.toBeInTheDocument()
      expect(screen.getByText('Weekly groceries (copy)')).toBeInTheDocument()
    })
  })

  it('deletes a transaction after confirming', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, {
      initialTransactions: [buildTransaction({ id: '1', description: 'Weekly groceries' })],
    })

    await user.click(screen.getByRole('button', { name: /delete weekly groceries/i }))
    await user.click(screen.getByRole('button', { name: /^delete$/i }))

    expect(screen.queryByText('Weekly groceries')).not.toBeInTheDocument()
    expect(screen.getByText(/no transactions yet/i)).toBeInTheDocument()
  })

  describe('CSV export', () => {
    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('exports all transactions regardless of active filters', async () => {
      const user = userEvent.setup()
      const { createObjectURL, clickSpy } = mockDownload()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: '1', description: 'Weekly groceries' }),
          buildTransaction({ id: '2', description: 'Movie night', categoryId: 'entertainment' }),
        ],
      })

      await user.type(screen.getByLabelText(/search transactions/i), 'movie')
      await user.click(screen.getByRole('button', { name: /export csv/i }))
      await user.click(screen.getByRole('menuitem', { name: /export all transactions/i }))

      expect(createObjectURL).toHaveBeenCalledTimes(1)
      expect(clickSpy).toHaveBeenCalledTimes(1)

      const blob = createObjectURL.mock.calls[0][0] as Blob
      const text = await readBlobText(blob)
      expect(text).toContain('Weekly groceries')
      expect(text).toContain('Movie night')
    })

    it('exports only the currently filtered transactions', async () => {
      const user = userEvent.setup()
      const { createObjectURL, clickSpy } = mockDownload()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: '1', description: 'Weekly groceries' }),
          buildTransaction({ id: '2', description: 'Movie night', categoryId: 'entertainment' }),
        ],
      })

      await user.type(screen.getByLabelText(/search transactions/i), 'movie')
      await user.click(screen.getByRole('button', { name: /export csv/i }))
      await user.click(screen.getByRole('menuitem', { name: /export filtered results/i }))

      expect(createObjectURL).toHaveBeenCalledTimes(1)
      expect(clickSpy).toHaveBeenCalledTimes(1)

      const blob = createObjectURL.mock.calls[0][0] as Blob
      const text = await readBlobText(blob)
      expect(text).toContain('Movie night')
      expect(text).not.toContain('Weekly groceries')
    })

    it('disables export options when there is nothing to export', async () => {
      const user = userEvent.setup()
      mockDownload()
      renderWithProviders(<Transactions />, { initialTransactions: [] })

      await user.click(screen.getByRole('button', { name: /export csv/i }))

      expect(screen.getByRole('menuitem', { name: /export all transactions/i })).toBeDisabled()
      expect(screen.getByRole('menuitem', { name: /export filtered results/i })).toBeDisabled()
    })
  })

  describe('date range filtering', () => {
    // Every fixture date below is computed relative to the REAL current
    // date (never mocked) using the same lib/date.ts helpers the feature
    // itself uses, so these tests stay deterministic on any day of the
    // year without depending on fake-timer/userEvent interaction quirks.
    const today = new Date()
    const thisMonthTodayIso = toISODate(today)
    const thisMonthStartIso = toISODate(startOfMonth(today))
    const lastMonthEndIso = toISODate(addDays(startOfMonth(today), -1))
    const lastMonthStartIso = toISODate(startOfMonth(addMonths(today, -1)))
    const withinLast3MonthsIso = toISODate(startOfMonth(addMonths(today, -2)))
    const beforeLast3MonthsIso = toISODate(addDays(startOfMonth(addMonths(today, -2)), -1))
    const thisYearStartIso = toISODate(startOfYear(today))
    const lastYearEndIso = toISODate(addDays(startOfYear(today), -1))

    const thisMonthToday = buildTransaction({ id: 'this-month-today', description: 'This month today', date: thisMonthTodayIso })
    const thisMonthStart = buildTransaction({
      id: 'this-month-start',
      description: 'This month start',
      date: thisMonthStartIso,
      type: 'income',
      amount: 500,
    })
    const lastMonthEnd = buildTransaction({ id: 'last-month-end', description: 'Last month end', date: lastMonthEndIso })
    const lastMonthStart = buildTransaction({
      id: 'last-month-start',
      description: 'Last month start',
      date: lastMonthStartIso,
      type: 'income',
      amount: 300,
    })
    const withinLast3Months = buildTransaction({
      id: 'within-last-3',
      description: 'Within last 3 months',
      date: withinLast3MonthsIso,
    })
    const beforeLast3Months = buildTransaction({
      id: 'before-last-3',
      description: 'Before last 3 months',
      date: beforeLast3MonthsIso,
    })
    const thisYearStart = buildTransaction({
      id: 'this-year-start',
      description: 'This year start',
      date: thisYearStartIso,
      type: 'income',
      amount: 1000,
    })
    const lastYearEnd = buildTransaction({ id: 'last-year-end', description: 'Last year end', date: lastYearEndIso })

    const allFixtureTransactions = [
      thisMonthToday,
      thisMonthStart,
      lastMonthEnd,
      lastMonthStart,
      withinLast3Months,
      beforeLast3Months,
      thisYearStart,
      lastYearEnd,
    ]

    it('"This month" includes only the current calendar month, inclusive of its first day', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

      await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'this-month')

      expect(screen.getByText('This month today')).toBeInTheDocument()
      expect(screen.getByText('This month start')).toBeInTheDocument()
      expect(screen.queryByText('Last month end')).not.toBeInTheDocument()
      expect(screen.queryByText('Before last 3 months')).not.toBeInTheDocument()
    })

    it('"Last month" includes only the previous calendar month, inclusive of its last day', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

      await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'last-month')

      expect(screen.getByText('Last month end')).toBeInTheDocument()
      expect(screen.getByText('Last month start')).toBeInTheDocument()
      expect(screen.queryByText('This month today')).not.toBeInTheDocument()
      expect(screen.queryByText('Within last 3 months')).not.toBeInTheDocument()
    })

    it('"Last 3 months" spans the current month and the two calendar months before it', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

      await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'last-3-months')

      expect(screen.getByText('This month today')).toBeInTheDocument()
      expect(screen.getByText('Last month start')).toBeInTheDocument()
      expect(screen.getByText('Within last 3 months')).toBeInTheDocument()
      expect(screen.queryByText('Before last 3 months')).not.toBeInTheDocument()
    })

    it('"This year" includes only the current calendar year, inclusive of January 1st', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

      await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'this-year')

      expect(screen.getByText('This year start')).toBeInTheDocument()
      expect(screen.getByText('This month today')).toBeInTheDocument()
      expect(screen.queryByText('Last year end')).not.toBeInTheDocument()
    })

    it('"All time" (the default) shows every transaction regardless of date', () => {
      renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

      for (const transaction of allFixtureTransactions) {
        expect(screen.getByText(transaction.description)).toBeInTheDocument()
      }
    })

    it('a custom range with the same start and end date matches only that exact day', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

      await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'custom')
      const startInput = screen.getByLabelText(/custom range start date/i)
      const endInput = screen.getByLabelText(/custom range end date/i)
      fireEvent.change(startInput, { target: { value: lastMonthStartIso } })
      fireEvent.change(endInput, { target: { value: lastMonthStartIso } })

      expect(screen.getByText('Last month start')).toBeInTheDocument()
      expect(screen.queryByText('Last month end')).not.toBeInTheDocument()
    })

    it('shows an inline warning and ignores the date filter when the custom range is invalid', async () => {
      renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

      await userEvent.setup().selectOptions(screen.getByLabelText(/filter by date range/i), 'custom')
      const startInput = screen.getByLabelText(/custom range start date/i)
      const endInput = screen.getByLabelText(/custom range end date/i)
      // An arbitrary start-after-end pair; the specific values don't matter,
      // only that start sorts after end.
      fireEvent.change(startInput, { target: { value: '2030-06-30' } })
      fireEvent.change(endInput, { target: { value: '2030-06-01' } })

      expect(screen.getByRole('alert')).toHaveTextContent(/start date must be on or before end date/i)
      // Gracefully degrades to "no date filter" rather than hiding everything.
      expect(screen.getByText('This month today')).toBeInTheDocument()
      expect(screen.getByText('Last year end')).toBeInTheDocument()
    })

    it('shows the empty state, not an error, when the date range matches nothing', async () => {
      renderWithProviders(<Transactions />, {
        initialTransactions: [thisMonthToday],
      })

      await userEvent.setup().selectOptions(screen.getByLabelText(/filter by date range/i), 'custom')
      const startInput = screen.getByLabelText(/custom range start date/i)
      const endInput = screen.getByLabelText(/custom range end date/i)
      fireEvent.change(startInput, { target: { value: '2000-01-01' } })
      fireEvent.change(endInput, { target: { value: '2000-01-31' } })

      expect(screen.getByText(/no matching transactions/i)).toBeInTheDocument()
      expect(screen.queryByText('This month today')).not.toBeInTheDocument()
    })

    it('combines the date filter with type, category and search filters together', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: 'a', description: 'This-month groceries', date: thisMonthTodayIso, type: 'expense', categoryId: 'food' }),
          buildTransaction({ id: 'b', description: 'This-month paycheck', date: thisMonthTodayIso, type: 'income', categoryId: 'salary' }),
          buildTransaction({ id: 'c', description: 'Last-month groceries', date: lastMonthStartIso, type: 'expense', categoryId: 'food' }),
        ],
      })

      await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'this-month')
      await user.selectOptions(screen.getByLabelText(/filter by type/i), 'expense')
      await user.type(screen.getByLabelText(/search transactions/i), 'groceries')

      expect(screen.getByText('This-month groceries')).toBeInTheDocument()
      expect(screen.queryByText('This-month paycheck')).not.toBeInTheDocument()
      expect(screen.queryByText('Last-month groceries')).not.toBeInTheDocument()
    })

    it('displays the matching count and the income/expense totals for the current filters', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

      await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'this-month')

      // Computed from the same range/membership logic the feature uses, rather
      // than a hardcoded count: on the 1st of January, "this month" and "this
      // year" share a start date, so a fixed assumption of exactly
      // thisMonthToday + thisMonthStart matching would be wrong on that day,
      // since thisYearStart's date would land in the range too.
      const thisMonthRange = getPresetDateRange('this-month', today)
      const expectedMatches = allFixtureTransactions.filter((transaction) =>
        isDateWithinRange(transaction.date, thisMonthRange),
      )
      const expectedTotals = getTotals(expectedMatches)

      expect(
        screen.getByText(`${expectedMatches.length} ${expectedMatches.length === 1 ? 'transaction' : 'transactions'}`),
      ).toBeInTheDocument()
      expect(screen.getByText(formatCurrency(expectedTotals.income))).toBeInTheDocument()
      expect(screen.getByText(formatCurrency(expectedTotals.expenses))).toBeInTheDocument()
    })

    it('Reset filters restores search, type, category, sort and date filters to their defaults', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

      await user.type(screen.getByLabelText(/search transactions/i), 'month')
      await user.selectOptions(screen.getByLabelText(/filter by type/i), 'income')
      await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'this-year')

      expect(screen.queryByText('Last year end')).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: /reset filters/i }))

      expect(screen.getByLabelText<HTMLInputElement>(/search transactions/i).value).toBe('')
      expect(screen.getByLabelText<HTMLSelectElement>(/filter by type/i).value).toBe('all')
      expect(screen.getByLabelText<HTMLSelectElement>(/filter by date range/i).value).toBe('all')
      for (const transaction of allFixtureTransactions) {
        expect(screen.getByText(transaction.description)).toBeInTheDocument()
      }
    })

    it('the Reset filters button is disabled when every filter is already at its default', () => {
      renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

      expect(screen.getByRole('button', { name: /reset filters/i })).toBeDisabled()
    })

    describe('filtered CSV export respects the selected date range', () => {
      afterEach(() => {
        vi.restoreAllMocks()
      })

      it('only includes transactions inside the active date range in the exported CSV', async () => {
        const user = userEvent.setup()
        const { createObjectURL } = mockDownload()
        renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

        await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'this-month')
        await user.click(screen.getByRole('button', { name: /export csv/i }))
        await user.click(screen.getByRole('menuitem', { name: /export filtered results/i }))

        const blob = createObjectURL.mock.calls[0][0] as Blob
        const text = await readBlobText(blob)
        expect(text).toContain('This month today')
        expect(text).toContain('This month start')
        expect(text).not.toContain('Last month end')
        expect(text).not.toContain('Last year end')
      })

      it('export all still ignores the date filter, matching the existing "export all" contract', async () => {
        const user = userEvent.setup()
        const { createObjectURL } = mockDownload()
        renderWithProviders(<Transactions />, { initialTransactions: allFixtureTransactions })

        await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'this-month')
        await user.click(screen.getByRole('button', { name: /export csv/i }))
        await user.click(screen.getByRole('menuitem', { name: /export all transactions/i }))

        const blob = createObjectURL.mock.calls[0][0] as Blob
        const text = await readBlobText(blob)
        expect(text).toContain('Last year end')
      })
    })
  })

  describe('amount range filtering', () => {
    const small = buildTransaction({ id: 'small', description: 'Small expense', amount: 5, type: 'expense' })
    const lowerBound = buildTransaction({ id: 'lower-bound', description: 'At lower bound', amount: 10, type: 'expense' })
    const middle = buildTransaction({ id: 'middle', description: 'Middle expense', amount: 30, type: 'expense' })
    const upperBound = buildTransaction({ id: 'upper-bound', description: 'At upper bound', amount: 50, type: 'income' })
    const large = buildTransaction({ id: 'large', description: 'Large income', amount: 100, type: 'income' })

    const allAmountFixtures = [small, lowerBound, middle, upperBound, large]

    it('filters by a minimum amount only, inclusive of the boundary', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allAmountFixtures })

      await user.type(screen.getByLabelText(/minimum amount/i), '10')

      expect(screen.queryByText('Small expense')).not.toBeInTheDocument()
      expect(screen.getByText('At lower bound')).toBeInTheDocument()
      expect(screen.getByText('Middle expense')).toBeInTheDocument()
      expect(screen.getByText('At upper bound')).toBeInTheDocument()
      expect(screen.getByText('Large income')).toBeInTheDocument()
    })

    it('filters by a maximum amount only, inclusive of the boundary', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allAmountFixtures })

      await user.type(screen.getByLabelText(/maximum amount/i), '50')

      expect(screen.getByText('Small expense')).toBeInTheDocument()
      expect(screen.getByText('At lower bound')).toBeInTheDocument()
      expect(screen.getByText('Middle expense')).toBeInTheDocument()
      expect(screen.getByText('At upper bound')).toBeInTheDocument()
      expect(screen.queryByText('Large income')).not.toBeInTheDocument()
    })

    it('combines minimum and maximum into an inclusive range', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allAmountFixtures })

      await user.type(screen.getByLabelText(/minimum amount/i), '10')
      await user.type(screen.getByLabelText(/maximum amount/i), '50')

      expect(screen.queryByText('Small expense')).not.toBeInTheDocument()
      expect(screen.getByText('At lower bound')).toBeInTheDocument()
      expect(screen.getByText('Middle expense')).toBeInTheDocument()
      expect(screen.getByText('At upper bound')).toBeInTheDocument()
      expect(screen.queryByText('Large income')).not.toBeInTheDocument()
    })

    it('applies the same amount bounds to income and expenses alike', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: 'exp-40', description: 'Expense 40', amount: 40, type: 'expense' }),
          buildTransaction({ id: 'inc-40', description: 'Income 40', amount: 40, type: 'income' }),
        ],
      })

      await user.type(screen.getByLabelText(/minimum amount/i), '40')
      await user.type(screen.getByLabelText(/maximum amount/i), '40')

      expect(screen.getByText('Expense 40')).toBeInTheDocument()
      expect(screen.getByText('Income 40')).toBeInTheDocument()
    })

    it('shows an inline warning and ignores the amount filter when the range is negative', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allAmountFixtures })

      await user.type(screen.getByLabelText(/minimum amount/i), '-5')

      expect(screen.getByRole('alert')).toHaveTextContent(/enter a valid, non-negative range/i)
      // Gracefully degrades to "no amount filter" rather than hiding everything.
      for (const transaction of allAmountFixtures) {
        expect(screen.getByText(transaction.description)).toBeInTheDocument()
      }
    })

    it('shows an inline warning and ignores the amount filter when the range is reversed', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allAmountFixtures })

      await user.type(screen.getByLabelText(/minimum amount/i), '50')
      await user.type(screen.getByLabelText(/maximum amount/i), '10')

      expect(screen.getByRole('alert')).toHaveTextContent(/enter a valid, non-negative range/i)
      for (const transaction of allAmountFixtures) {
        expect(screen.getByText(transaction.description)).toBeInTheDocument()
      }
    })

    it('shows the empty state, not an error, when the amount range matches nothing', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allAmountFixtures })

      await user.type(screen.getByLabelText(/minimum amount/i), '1000')

      expect(screen.getByText(/no matching transactions/i)).toBeInTheDocument()
    })

    it('combines the amount filter with type, category and search filters together', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: 'a', description: 'Cheap groceries', amount: 15, type: 'expense', categoryId: 'food' }),
          buildTransaction({ id: 'b', description: 'Expensive groceries', amount: 90, type: 'expense', categoryId: 'food' }),
          buildTransaction({ id: 'c', description: 'Cheap paycheck', amount: 15, type: 'income', categoryId: 'salary' }),
        ],
      })

      await user.selectOptions(screen.getByLabelText(/filter by type/i), 'expense')
      await user.type(screen.getByLabelText(/minimum amount/i), '10')
      await user.type(screen.getByLabelText(/maximum amount/i), '50')
      await user.type(screen.getByLabelText(/search transactions/i), 'groceries')

      expect(screen.getByText('Cheap groceries')).toBeInTheDocument()
      expect(screen.queryByText('Expensive groceries')).not.toBeInTheDocument()
      expect(screen.queryByText('Cheap paycheck')).not.toBeInTheDocument()
    })

    it('updates the matching count and totals as the amount filter changes', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allAmountFixtures })

      await user.type(screen.getByLabelText(/minimum amount/i), '10')
      await user.type(screen.getByLabelText(/maximum amount/i), '50')

      const expectedTotals = getTotals([lowerBound, middle, upperBound])
      expect(screen.getByText('3 transactions')).toBeInTheDocument()
      expect(screen.getByText(formatCurrency(expectedTotals.income))).toBeInTheDocument()
      expect(screen.getByText(formatCurrency(expectedTotals.expenses))).toBeInTheDocument()
    })

    it('Reset filters clears the amount range', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Transactions />, { initialTransactions: allAmountFixtures })

      await user.type(screen.getByLabelText(/minimum amount/i), '10')
      await user.type(screen.getByLabelText(/maximum amount/i), '50')
      expect(screen.queryByText('Small expense')).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: /reset filters/i }))

      expect(screen.getByLabelText<HTMLInputElement>(/minimum amount/i).value).toBe('')
      expect(screen.getByLabelText<HTMLInputElement>(/maximum amount/i).value).toBe('')
      for (const transaction of allAmountFixtures) {
        expect(screen.getByText(transaction.description)).toBeInTheDocument()
      }
    })

    describe('filtered CSV export respects the selected amount range', () => {
      afterEach(() => {
        vi.restoreAllMocks()
      })

      it('only includes transactions inside the active amount range in the exported CSV', async () => {
        const user = userEvent.setup()
        const { createObjectURL } = mockDownload()
        renderWithProviders(<Transactions />, { initialTransactions: allAmountFixtures })

        await user.type(screen.getByLabelText(/minimum amount/i), '10')
        await user.type(screen.getByLabelText(/maximum amount/i), '50')
        await user.click(screen.getByRole('button', { name: /export csv/i }))
        await user.click(screen.getByRole('menuitem', { name: /export filtered results/i }))

        const blob = createObjectURL.mock.calls[0][0] as Blob
        const text = await readBlobText(blob)
        expect(text).toContain('At lower bound')
        expect(text).toContain('At upper bound')
        expect(text).not.toContain('Small expense')
        expect(text).not.toContain('Large income')
      })

      it('export all still ignores the amount filter, matching the existing "export all" contract', async () => {
        const user = userEvent.setup()
        const { createObjectURL } = mockDownload()
        renderWithProviders(<Transactions />, { initialTransactions: allAmountFixtures })

        await user.type(screen.getByLabelText(/minimum amount/i), '10')
        await user.type(screen.getByLabelText(/maximum amount/i), '50')
        await user.click(screen.getByRole('button', { name: /export csv/i }))
        await user.click(screen.getByRole('menuitem', { name: /export all transactions/i }))

        const blob = createObjectURL.mock.calls[0][0] as Blob
        const text = await readBlobText(blob)
        expect(text).toContain('Large income')
      })
    })
  })
})
