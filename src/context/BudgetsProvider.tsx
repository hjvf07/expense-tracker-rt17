import { useEffect, useState, type ReactNode } from 'react'
import { BudgetsContext } from './budgets-context'
import { readFromStorage, writeToStorage } from '../lib/storage'
import { createId } from '../lib/id'
import { generateSampleBudgets } from '../data/sampleData'
import type { Budget, BudgetInput } from '../types'

const BUDGETS_STORAGE_KEY = 'expense-tracker:budgets'

function getInitialBudgets(): Budget[] {
  const stored = readFromStorage<Budget[] | null>(BUDGETS_STORAGE_KEY, null)
  if (stored && Array.isArray(stored)) return stored
  return generateSampleBudgets()
}

interface BudgetsProviderProps {
  children: ReactNode
  initialBudgets?: Budget[]
}

export function BudgetsProvider({ children, initialBudgets }: BudgetsProviderProps) {
  const [budgets, setBudgets] = useState<Budget[]>(() => initialBudgets ?? getInitialBudgets())

  useEffect(() => {
    writeToStorage(BUDGETS_STORAGE_KEY, budgets)
  }, [budgets])

  function addBudget(input: BudgetInput) {
    const budget: Budget = {
      ...input,
      id: createId(),
    }
    setBudgets((current) => [...current, budget])
  }

  function updateBudget(id: string, input: BudgetInput) {
    setBudgets((current) =>
      current.map((budget) => (budget.id === id ? { ...budget, ...input } : budget)),
    )
  }

  function deleteBudget(id: string) {
    setBudgets((current) => current.filter((budget) => budget.id !== id))
  }

  return (
    <BudgetsContext value={{ budgets, addBudget, updateBudget, deleteBudget }}>
      {children}
    </BudgetsContext>
  )
}
