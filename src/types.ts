export type TransactionType = 'income' | 'expense'

export interface Category {
  id: string
  name: string
  type: TransactionType
  color: string
  icon: string
}

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  categoryId: string
  description: string
  date: string
  createdAt: string
}

export type TransactionInput = Omit<Transaction, 'id' | 'createdAt'>

export interface Budget {
  id: string
  categoryId: string
  month: string
  limit: number
}

export type BudgetInput = Omit<Budget, 'id'>

export type SortField = 'date' | 'amount' | 'description'
export type SortDirection = 'asc' | 'desc'

export type Theme = 'light' | 'dark'
