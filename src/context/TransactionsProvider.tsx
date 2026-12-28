import { useEffect, useState, type ReactNode } from 'react'
import { TransactionsContext } from './transactions-context'
import { readFromStorage, writeToStorage } from '../lib/storage'
import { createId } from '../lib/id'
import { generateSampleTransactions } from '../data/sampleData'
import type { Transaction, TransactionInput } from '../types'

const TRANSACTIONS_STORAGE_KEY = 'expense-tracker:transactions'

function getInitialTransactions(): Transaction[] {
  const stored = readFromStorage<Transaction[] | null>(TRANSACTIONS_STORAGE_KEY, null)
  if (stored && Array.isArray(stored)) return stored
  return generateSampleTransactions()
}

interface TransactionsProviderProps {
  children: ReactNode
  initialTransactions?: Transaction[]
}

export function TransactionsProvider({ children, initialTransactions }: TransactionsProviderProps) {
  const [transactions, setTransactions] = useState<Transaction[]>(
    () => initialTransactions ?? getInitialTransactions(),
  )

  useEffect(() => {
    writeToStorage(TRANSACTIONS_STORAGE_KEY, transactions)
  }, [transactions])

  function addTransaction(input: TransactionInput) {
    const transaction: Transaction = {
      ...input,
      id: createId(),
      createdAt: new Date().toISOString(),
    }
    setTransactions((current) => [transaction, ...current])
  }

  function updateTransaction(id: string, input: TransactionInput) {
    setTransactions((current) =>
      current.map((transaction) =>
        transaction.id === id ? { ...transaction, ...input } : transaction,
      ),
    )
  }

  function deleteTransaction(id: string) {
    setTransactions((current) => current.filter((transaction) => transaction.id !== id))
  }

  return (
    <TransactionsContext
      value={{ transactions, addTransaction, updateTransaction, deleteTransaction }}
    >
      {children}
    </TransactionsContext>
  )
}
