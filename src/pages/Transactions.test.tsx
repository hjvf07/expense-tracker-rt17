import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Transactions } from './Transactions'
import { renderWithProviders, buildTransaction } from '../test/test-utils'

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
})
