import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactElement } from 'react'
import { ThemeProvider } from '../context/ThemeProvider'
import { TransactionsProvider } from '../context/TransactionsProvider'
import { BudgetsProvider } from '../context/BudgetsProvider'
import type { Budget, Transaction } from '../types'

interface RenderOptions {
  initialTransactions?: Transaction[]
  initialBudgets?: Budget[]
  route?: string
}

export function renderWithProviders(
  ui: ReactElement,
  { initialTransactions = [], initialBudgets = [], route = '/' }: RenderOptions = {},
) {
  return render(
    <ThemeProvider>
      <TransactionsProvider initialTransactions={initialTransactions}>
        <BudgetsProvider initialBudgets={initialBudgets}>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </BudgetsProvider>
      </TransactionsProvider>
    </ThemeProvider>,
  )
}

export function buildTransaction(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: overrides.id ?? `txn-${Math.random().toString(36).slice(2)}`,
    type: 'expense',
    amount: 50,
    categoryId: 'food',
    description: 'Groceries',
    date: '2026-06-15',
    createdAt: '2026-06-15T00:00:00.000Z',
    ...overrides,
  }
}

export function buildBudget(overrides: Partial<Budget> = {}): Budget {
  return {
    id: overrides.id ?? `budget-${Math.random().toString(36).slice(2)}`,
    categoryId: 'food',
    month: '2026-06',
    limit: 400,
    ...overrides,
  }
}
