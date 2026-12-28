import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ThemeProvider } from './ThemeProvider'
import { TransactionsProvider } from './TransactionsProvider'
import { useTheme } from '../hooks/useTheme'
import { useTransactions } from '../hooks/useTransactions'

function ThemeConsumer() {
  const { theme, toggleTheme } = useTheme()
  return (
    <button type="button" onClick={toggleTheme}>
      current theme: {theme}
    </button>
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
