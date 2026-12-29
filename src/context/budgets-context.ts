import { createContext } from 'react'
import type { Budget, BudgetInput } from '../types'

export interface BudgetsContextValue {
  budgets: Budget[]
  addBudget: (input: BudgetInput) => void
  updateBudget: (id: string, input: BudgetInput) => void
  deleteBudget: (id: string) => void
}

export const BudgetsContext = createContext<BudgetsContextValue | undefined>(undefined)
