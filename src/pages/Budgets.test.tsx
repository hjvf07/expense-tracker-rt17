import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Budgets } from './Budgets'
import { renderWithProviders, buildBudget, buildTransaction } from '../test/test-utils'
import { addMonths, monthKey } from '../lib/date'

const CURRENT_MONTH = monthKey(new Date())
const PREVIOUS_MONTH = monthKey(addMonths(new Date(), -1))

describe('Budgets page', () => {
  it('renders an empty state when no budgets exist for the month', () => {
    renderWithProviders(<Budgets />, { route: '/budgets' })

    expect(screen.getByText(/no budgets for this month/i)).toBeInTheDocument()
  })

  it('shows budgeted, spent and remaining amounts with a progress indicator', () => {
    renderWithProviders(<Budgets />, {
      route: '/budgets',
      initialBudgets: [buildBudget({ categoryId: 'food', month: CURRENT_MONTH, limit: 400 })],
      initialTransactions: [
        buildTransaction({ categoryId: 'food', amount: 100, date: `${CURRENT_MONTH}-05` }),
      ],
    })

    expect(screen.getByText('Food & Dining')).toBeInTheDocument()
    expect(screen.getByText('$100.00 of $400.00')).toBeInTheDocument()
    expect(screen.getByText('$300.00 left')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25')
  })

  it('highlights categories approaching or exceeding their budget', () => {
    renderWithProviders(<Budgets />, {
      route: '/budgets',
      initialBudgets: [
        buildBudget({ id: 'warn', categoryId: 'food', month: CURRENT_MONTH, limit: 100 }),
        buildBudget({ id: 'over', categoryId: 'housing', month: CURRENT_MONTH, limit: 100 }),
      ],
      initialTransactions: [
        buildTransaction({ categoryId: 'food', amount: 85, date: `${CURRENT_MONTH}-05` }),
        buildTransaction({ categoryId: 'housing', amount: 130, date: `${CURRENT_MONTH}-05` }),
      ],
    })

    expect(screen.getByText('Near limit')).toBeInTheDocument()
    expect(screen.getByText('Over budget')).toBeInTheDocument()
    expect(screen.getByText('$30.00 over')).toBeInTheDocument()
  })

  it('creates a new budget through the form', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Budgets />, { route: '/budgets' })

    await user.click(screen.getByRole('button', { name: /add budget/i }))
    const dialog = screen.getByRole('dialog')
    await user.selectOptions(within(dialog).getByLabelText('Category'), 'food')
    await user.type(within(dialog).getByLabelText('Monthly limit'), '350')
    await user.click(within(dialog).getByRole('button', { name: 'Add budget' }))

    expect(await screen.findByText('Food & Dining')).toBeInTheDocument()
    expect(screen.getByText('$0.00 of $350.00')).toBeInTheDocument()
  })

  it('edits an existing budget amount', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Budgets />, {
      route: '/budgets',
      initialBudgets: [buildBudget({ categoryId: 'food', month: CURRENT_MONTH, limit: 400 })],
    })

    await user.click(screen.getByRole('button', { name: /edit food & dining budget/i }))
    const dialog = screen.getByRole('dialog')
    const limitInput = within(dialog).getByLabelText('Monthly limit')
    await user.clear(limitInput)
    await user.type(limitInput, '600')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('$0.00 of $600.00')).toBeInTheDocument()
  })

  it('deletes a budget after confirming', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Budgets />, {
      route: '/budgets',
      initialBudgets: [buildBudget({ categoryId: 'food', month: CURRENT_MONTH, limit: 400 })],
    })

    await user.click(screen.getByRole('button', { name: /delete food & dining budget/i }))
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(await screen.findByText(/no budgets for this month/i)).toBeInTheDocument()
  })

  it('switches months and shows the data for the selected month', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Budgets />, {
      route: '/budgets',
      initialBudgets: [buildBudget({ categoryId: 'food', month: PREVIOUS_MONTH, limit: 400 })],
    })

    expect(screen.getByText(/no budgets for this month/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Previous month' }))

    expect(await screen.findByText('Food & Dining')).toBeInTheDocument()
  })
})
