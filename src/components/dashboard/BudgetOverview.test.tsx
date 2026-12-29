import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { BudgetOverview } from './BudgetOverview'
import { getBudgetProgress } from '../../lib/budgets'
import { buildBudget, buildTransaction } from '../../test/test-utils'

function renderOverview(progress: ReturnType<typeof getBudgetProgress>) {
  return render(
    <MemoryRouter>
      <BudgetOverview progress={progress} />
    </MemoryRouter>,
  )
}

describe('BudgetOverview', () => {
  it('shows an empty state with a link to the budgets page when nothing is tracked', () => {
    renderOverview([])

    expect(screen.getByText(/no budgets set/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /go to budgets/i })).toHaveAttribute('href', '/budgets')
  })

  it('shows overall usage and lists categories that need attention', () => {
    const budgets = [
      buildBudget({ id: 'warn', categoryId: 'food', month: '2026-06', limit: 100 }),
      buildBudget({ id: 'ok', categoryId: 'housing', month: '2026-06', limit: 1000 }),
    ]
    const transactions = [
      buildTransaction({ categoryId: 'food', amount: 85, date: '2026-06-05' }),
      buildTransaction({ categoryId: 'housing', amount: 100, date: '2026-06-05' }),
    ]
    const progress = getBudgetProgress(budgets, transactions, '2026-06')

    renderOverview(progress)

    expect(screen.getByText('$185.00 of $1,100.00')).toBeInTheDocument()
    expect(screen.getByText('Food & Dining')).toBeInTheDocument()
    expect(screen.queryByText('Housing')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /view all budgets/i })).toHaveAttribute('href', '/budgets')
  })
})
