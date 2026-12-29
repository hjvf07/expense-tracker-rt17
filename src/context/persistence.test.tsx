import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ThemeProvider } from './ThemeProvider'
import { TransactionsProvider } from './TransactionsProvider'
import { BudgetsProvider } from './BudgetsProvider'
import { useTheme } from '../hooks/useTheme'
import { useTransactions } from '../hooks/useTransactions'
import { useBudgets } from '../hooks/useBudgets'

function ThemeConsumer() {
  const { theme, toggleTheme } = useTheme()
  return (
    <button type="button" onClick={toggleTheme}>
      current theme: {theme}
    </button>
  )
}

function BudgetsConsumer() {
  const { budgets, addBudget, updateBudget, deleteBudget } = useBudgets()
  return (
    <div>
      <button
        type="button"
        onClick={() => addBudget({ categoryId: 'food', month: '2026-06', limit: 400 })}
      >
        add
      </button>
      <button
        type="button"
        onClick={() => {
          const current = budgets[0]
          if (current) {
            updateBudget(current.id, { categoryId: current.categoryId, month: current.month, limit: 500 })
          }
        }}
      >
        update
      </button>
      <button type="button" onClick={() => budgets[0] && deleteBudget(budgets[0].id)}>
        delete
      </button>
      <span>count: {budgets.length}</span>
      <span>limit: {budgets[0]?.limit ?? 'none'}</span>
    </div>
  )
}

function TransactionsConsumer() {
  const { transactions, addTransaction } = useTransactions()
  return (
    <div>
      <button
        type="button"
        onClick={() =>
          addTransaction({
            type: 'expense',
            amount: 15,
            categoryId: 'food',
            description: 'Snack',
            date: '2026-06-01',
          })
        }
      >
        add
      </button>
      <span>count: {transactions.length}</span>
    </div>
  )
}

describe('theme persistence', () => {
  it('persists the theme choice to localStorage and toggles the dark class', async () => {
    const user = userEvent.setup()
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    )

    expect(JSON.parse(window.localStorage.getItem('expense-tracker:theme') ?? '""')).toBe('light')

    await user.click(screen.getByRole('button'))

    expect(JSON.parse(window.localStorage.getItem('expense-tracker:theme') ?? '""')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})

describe('transactions persistence', () => {
  it('writes new transactions to localStorage and reloads them on remount', async () => {
    const user = userEvent.setup()
    render(
      <TransactionsProvider initialTransactions={[]}>
        <TransactionsConsumer />
      </TransactionsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'add' }))
    expect(await screen.findByText('count: 1')).toBeInTheDocument()

    const stored = JSON.parse(window.localStorage.getItem('expense-tracker:transactions') ?? '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ description: 'Snack', amount: 15 })

    cleanup()

    render(
      <TransactionsProvider>
        <TransactionsConsumer />
      </TransactionsProvider>,
    )

    expect(await screen.findByText('count: 1')).toBeInTheDocument()
  })
})

describe('budgets persistence', () => {
  it('writes new budgets to localStorage and reloads them on remount', async () => {
    const user = userEvent.setup()
    render(
      <BudgetsProvider initialBudgets={[]}>
        <BudgetsConsumer />
      </BudgetsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'add' }))
    expect(await screen.findByText('count: 1')).toBeInTheDocument()

    const stored = JSON.parse(window.localStorage.getItem('expense-tracker:budgets') ?? '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ categoryId: 'food', month: '2026-06', limit: 400 })

    cleanup()

    render(
      <BudgetsProvider>
        <BudgetsConsumer />
      </BudgetsProvider>,
    )

    expect(await screen.findByText('count: 1')).toBeInTheDocument()
  })

  it('updates and deletes budgets, persisting each change', async () => {
    const user = userEvent.setup()
    render(
      <BudgetsProvider initialBudgets={[]}>
        <BudgetsConsumer />
      </BudgetsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'add' }))
    await user.click(screen.getByRole('button', { name: 'update' }))
    expect(await screen.findByText('limit: 500')).toBeInTheDocument()

    let stored = JSON.parse(window.localStorage.getItem('expense-tracker:budgets') ?? '[]')
    expect(stored[0]).toMatchObject({ limit: 500 })

    await user.click(screen.getByRole('button', { name: 'delete' }))
    expect(await screen.findByText('count: 0')).toBeInTheDocument()

    stored = JSON.parse(window.localStorage.getItem('expense-tracker:budgets') ?? '[]')
    expect(stored).toHaveLength(0)
  })
})
