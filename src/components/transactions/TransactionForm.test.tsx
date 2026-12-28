import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TransactionForm } from './TransactionForm'

describe('TransactionForm', () => {
  it('shows validation errors when required fields are missing', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<TransactionForm open transaction={null} onClose={vi.fn()} onSubmit={onSubmit} />)

    await user.click(screen.getByRole('button', { name: /add transaction/i }))

    expect(await screen.findByText(/enter an amount greater than 0/i)).toBeInTheDocument()
    expect(screen.getByText(/select a category\./i)).toBeInTheDocument()
    expect(screen.getByText(/enter a description/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits a valid expense transaction', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<TransactionForm open transaction={null} onClose={vi.fn()} onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText(/amount/i), '42.50')
    await user.selectOptions(screen.getByLabelText(/category/i), 'food')
    await user.type(screen.getByLabelText(/description/i), 'Lunch with team')

    await user.click(screen.getByRole('button', { name: /add transaction/i }))

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'expense',
        amount: 42.5,
        categoryId: 'food',
        description: 'Lunch with team',
      }),
    )
  })

  it('rejects a future date', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<TransactionForm open transaction={null} onClose={vi.fn()} onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText(/amount/i), '10')
    await user.selectOptions(screen.getByLabelText(/category/i), 'food')
    await user.type(screen.getByLabelText(/description/i), 'Future expense')

    const dateInput = screen.getByLabelText(/date/i)
    fireEvent.change(dateInput, { target: { value: '2099-01-01' } })

    await user.click(screen.getByRole('button', { name: /add transaction/i }))

    expect(await screen.findByText(/date cannot be in the future/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('only lists income categories when the income type is selected', async () => {
    const user = userEvent.setup()

    render(<TransactionForm open transaction={null} onClose={vi.fn()} onSubmit={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /^income$/i }))

    expect(screen.getByRole('option', { name: 'Salary' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Housing' })).not.toBeInTheDocument()
  })
})
