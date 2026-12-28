import { createContext } from 'react'
import type { Transaction, TransactionInput } from '../types'

export interface TransactionsContextValue {
  transactions: Transaction[]
  addTransaction: (input: TransactionInput) => void
  updateTransaction: (id: string, input: TransactionInput) => void
  deleteTransaction: (id: string) => void
}

export const TransactionsContext = createContext<TransactionsContextValue | undefined>(undefined)
