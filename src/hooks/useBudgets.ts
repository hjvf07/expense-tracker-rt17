import { use } from 'react'
import { BudgetsContext } from '../context/budgets-context'

export function useBudgets() {
  const context = use(BudgetsContext)
  if (!context) {
    throw new Error('useBudgets must be used within a BudgetsProvider')
  }
  return context
}
