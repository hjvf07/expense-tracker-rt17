import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Transactions } from './Transactions'
import { renderWithProviders, buildTransaction } from '../test/test-utils'
import type { Transaction } from '../types'

function buildManyTransactions(count: number): Transaction[] {
  return Array.from({ length: count }, (_, index) => {
    const n = index + 1
    const label = String(n).padStart(2, '0')
    return buildTransaction({
      id: `txn-${n}`,
      description: `Txn ${label}`,
      date: `2026-01-${label}`,
    })
  })
}

describe('Transaction list pagination', () => {
  it('defaults to 25 per page and shows the current range and total', () => {
    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(30) })

    // date-desc default sort: Txn 30 is newest, Txn 01 is oldest.
    expect(screen.getByText('30 transactions')).toBeInTheDocument()
    expect(screen.getByText('1–25')).toBeInTheDocument()
    expect(screen.getByText('Txn 30')).toBeInTheDocument()
    expect(screen.getByText('Txn 06')).toBeInTheDocument()
    expect(screen.queryByText('Txn 05')).not.toBeInTheDocument()
  })

  it('does not render page navigation when everything fits on one page', () => {
    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(5) })

    expect(screen.queryByRole('navigation', { name: /transaction pages/i })).not.toBeInTheDocument()
    expect(screen.getByText('1–5')).toBeInTheDocument()
  })

  it('navigates to the next page and back with Previous/Next', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(30) })

    expect(screen.getByRole('button', { name: /previous page/i })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /next page/i }))

    expect(screen.getByText('26–30')).toBeInTheDocument()
    expect(screen.getByText('Txn 05')).toBeInTheDocument()
    expect(screen.getByText('Txn 01')).toBeInTheDocument()
    expect(screen.queryByText('Txn 06')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /next page/i })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /previous page/i }))

    expect(screen.getByText('1–25')).toBeInTheDocument()
    expect(screen.getByText('Txn 30')).toBeInTheDocument()
    expect(screen.queryByText('Txn 05')).not.toBeInTheDocument()
  })

  it('jumps to a numbered page directly', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(30) })

    await user.selectOptions(screen.getByLabelText(/transactions per page/i), '10')
    await user.click(screen.getByRole('button', { name: 'Page 3' }))

    expect(screen.getByText('21–30')).toBeInTheDocument()
    expect(screen.getByText('Txn 01')).toBeInTheDocument()
    expect(screen.getByText('Txn 10')).toBeInTheDocument()
    expect(screen.queryByText('Txn 11')).not.toBeInTheDocument()
  })

  it('changing the page size resets to the first page', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(30) })

    await user.click(screen.getByRole('button', { name: /next page/i }))
    expect(screen.getByText('Txn 05')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText(/transactions per page/i), '10')

    expect(screen.getByText('1–10')).toBeInTheDocument()
    expect(screen.getByText('Txn 30')).toBeInTheDocument()
  })

  it('resets to the first page when the search text changes', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(30) })

    await user.click(screen.getByRole('button', { name: /next page/i }))
    expect(screen.getByText('Txn 05')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/search transactions/i), 'Txn 1')

    // "Txn 1" only matches Txn 10-19 (10 results), so the stale page-2 view
    // (which doesn't include any of them) must not linger.
    expect(screen.getByText('1–10')).toBeInTheDocument()
    expect(screen.getByText('Txn 19')).toBeInTheDocument()
    expect(screen.getByText('Txn 10')).toBeInTheDocument()
  })

  it('resets to the first page when a filter changes', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, {
      initialTransactions: [
        ...buildManyTransactions(30),
        buildTransaction({ id: 'income-1', description: 'Salary', type: 'income', categoryId: 'salary', date: '2026-02-01' }),
      ],
    })

    await user.click(screen.getByRole('button', { name: /next page/i }))
    expect(screen.getByText('Txn 05')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText(/filter by type/i), 'expense')

    expect(screen.getByText('1–25')).toBeInTheDocument()
    expect(screen.getByText('Txn 30')).toBeInTheDocument()
  })

  it('resets to the first page when the amount range changes', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(30) })

    await user.click(screen.getByRole('button', { name: /next page/i }))
    expect(screen.getByText('Txn 05')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/minimum amount/i), '10')

    expect(screen.getByText('1–25')).toBeInTheDocument()
    expect(screen.getByText('Txn 30')).toBeInTheDocument()
  })

  it('shows the empty state and hides pagination when no transactions match', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(30) })

    await user.type(screen.getByLabelText(/search transactions/i), 'nothing matches this')

    expect(screen.getByText(/no matching transactions/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/transactions per page/i)).not.toBeInTheDocument()
  })

  it('clamps back to the last valid page after deleting the only item on the final page', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(21) })

    await user.selectOptions(screen.getByLabelText(/transactions per page/i), '10')
    await user.click(screen.getByRole('button', { name: 'Page 3' }))

    // Page 3 of 21 items at 10/page holds only the oldest transaction, Txn 01.
    expect(screen.getByText('21–21')).toBeInTheDocument()
    expect(screen.getByText('Txn 01')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /delete txn 01/i }))
    await user.click(screen.getByRole('button', { name: /^delete$/i }))

    expect(screen.queryByText('Txn 01')).not.toBeInTheDocument()
    expect(screen.getByText('11–20')).toBeInTheDocument()
    expect(screen.getByText('Txn 02')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /next page/i })).toBeDisabled()
  })

  it('keeps the current page valid after duplicating a transaction', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(25) })

    expect(screen.getByText('1–25')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /duplicate txn 25/i }))
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: /add transaction/i }))

    expect(screen.getByText('26 transactions')).toBeInTheDocument()
    expect(screen.getByText('1–25')).toBeInTheDocument()
  })
})
