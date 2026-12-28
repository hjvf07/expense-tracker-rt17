import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Dashboard } from './Dashboard'
import { renderWithProviders, buildTransaction } from '../test/test-utils'

describe('Dashboard page', () => {
  it('shows totals for income, expenses and balance', () => {
    renderWithProviders(<Dashboard />, {
      initialTransactions: [
        buildTransaction({ id: '1', type: 'income', categoryId: 'salary', amount: 2000, date: '2026-06-01' }),
        buildTransaction({ id: '2', type: 'expense', categoryId: 'food', amount: 300, date: '2026-06-05' }),
      ],
    })

    expect(screen.getByText('Current balance')).toBeInTheDocument()
    expect(screen.getByText('$1,700.00')).toBeInTheDocument()
    expect(screen.getByText('$2,000.00')).toBeInTheDocument()
    expect(screen.getByText('$300.00')).toBeInTheDocument()
  })

  it('renders an empty state when there are no transactions', () => {
    renderWithProviders(<Dashboard />, { initialTransactions: [] })

    expect(screen.getByText(/no transactions yet/i)).toBeInTheDocument()
    expect(screen.getByText(/no expenses this month/i)).toBeInTheDocument()
  })
})
