import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { Transactions } from './Transactions'
import { buildTransaction, renderWithProviders } from '../test/test-utils'

it('groups the filtered page, resets pagination and persists grouping through reset and remount', async () => {
  const user = userEvent.setup()
  const rows = Array.from({ length: 12 }, (_, i) => buildTransaction({
    id: String(i), description: 'Visible ' + i, date: '2026-01-02', amount: 10,
  }))
  rows.push(buildTransaction({ id: 'excluded', description: 'Excluded', date: '2026-02-01', amount: 999 }))
  renderWithProviders(<Transactions />, { initialTransactions: rows })
  expect(screen.queryByRole('region')).not.toBeInTheDocument()
  await user.selectOptions(screen.getByLabelText(/transactions per page/i), '10')
  await user.type(screen.getByLabelText(/search transactions/i), 'Visible')
  await user.click(screen.getByRole('button', { name: /next page/i }))
  await user.selectOptions(screen.getByLabelText('Group by'), 'day')
  expect(screen.getByRole('button', { name: /previous page/i })).toBeDisabled()
  let group = screen.getByRole('region', { name: 'January 2, 2026' })
  expect(within(group).getByText('10 transactions')).toBeInTheDocument()
  expect(within(group).getByText('Net balance -$100.00')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /next page/i }))
  group = screen.getByRole('region', { name: 'January 2, 2026' })
  expect(within(group).getByText('2 transactions')).toBeInTheDocument()
  expect(within(group).getByText('Net balance -$20.00')).toBeInTheDocument()
  await user.selectOptions(screen.getByLabelText('Group by'), 'month')
  expect(screen.getByRole('region', { name: 'January 2026' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /reset filters/i }))
  cleanup()
  renderWithProviders(<Transactions />, { initialTransactions: rows })
  expect(screen.getByLabelText('Group by')).toHaveValue('month')
  expect(screen.getByRole('region', { name: 'February 2026' })).toBeInTheDocument()
})
