import { use } from 'react'
import { TransactionsContext } from '../context/transactions-context'

export function useTransactions() {
  const context = use(TransactionsContext)
  if (!context) {
    throw new Error('useTransactions must be used within a TransactionsProvider')
  }
  return context
}
