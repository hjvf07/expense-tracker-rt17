import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TransactionForm } from './TransactionForm'
import type { Transaction } from '../../types'

const sourceTransaction: Transaction = {
  id: 'txn-1',
  type: 'expense',
  amount: 42.5,
  categoryId: 'food',
  description: 'Lunch with team',
  date: '2026-01-15',
  createdAt: '2026-01-15T00:00:00.000Z',
}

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

  describe('duplicating a transaction', () => {
    it('prefills the form from duplicateFrom and labels it as a duplicate, not an edit', () => {
      render(
        <TransactionForm
          open
          transaction={null}
          duplicateFrom={sourceTransaction}
          onClose={vi.fn()}
          onSubmit={vi.fn()}
        />,
      )

      expect(screen.getByRole('heading', { name: /duplicate transaction/i })).toBeInTheDocument()
      expect(screen.getByLabelText<HTMLInputElement>(/amount/i).value).toBe('42.5')
      expect(screen.getByLabelText<HTMLInputElement>(/description/i).value).toBe('Lunch with team')
      expect(screen.getByLabelText<HTMLSelectElement>(/category/i).value).toBe('food')
      expect(screen.getByLabelText<HTMLInputElement>(/date/i).value).toBe('2026-01-15')
      // Submitting from a duplicate uses the "add" wording, never "save changes" (which is edit-only).
      expect(screen.getByRole('button', { name: /add transaction/i })).toBeInTheDocument()
    })

    it('submits the edited duplicate values without any reference to the source id', async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn()

      render(
        <TransactionForm
          open
          transaction={null}
          duplicateFrom={sourceTransaction}
          onClose={vi.fn()}
          onSubmit={onSubmit}
        />,
      )

      await user.clear(screen.getByLabelText(/description/i))
      await user.type(screen.getByLabelText(/description/i), 'Lunch with team (copy)')
      await user.click(screen.getByRole('button', { name: /add transaction/i }))

      expect(onSubmit).toHaveBeenCalledWith({
        type: 'expense',
        amount: 42.5,
        categoryId: 'food',
        description: 'Lunch with team (copy)',
        date: '2026-01-15',
      })
    })
  })
})
