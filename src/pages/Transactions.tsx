import { useMemo, useState } from 'react'
import { useTransactions } from '../hooks/useTransactions'
import { TransactionFilters, type SortValue, type TypeFilter } from '../components/transactions/TransactionFilters'
import { TransactionList } from '../components/transactions/TransactionList'
import { TransactionForm } from '../components/transactions/TransactionForm'
import { ExportMenu } from '../components/transactions/ExportMenu'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ListIcon, PlusIcon } from '../components/ui/icons'
import { getCategoryById } from '../data/categories'
import { buildCsvFilename, downloadCsv, transactionsToCsv } from '../lib/csv'
import type { SortDirection, SortField, Transaction, TransactionInput } from '../types'

export function Transactions() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useTransactions()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortValue, setSortValue] = useState<SortValue>('date-desc')

  const [formOpen, setFormOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null)

  const filteredTransactions = useMemo(() => {
    const [sortField, sortDirection] = sortValue.split('-') as [SortField, SortDirection]
    const query = search.trim().toLowerCase()

    const filtered = transactions.filter((transaction) => {
      if (typeFilter !== 'all' && transaction.type !== typeFilter) return false
      if (categoryFilter !== 'all' && transaction.categoryId !== categoryFilter) return false
      if (query) {
        const category = getCategoryById(transaction.categoryId)
        const haystack = `${transaction.description} ${category?.name ?? ''}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })

    const direction = sortDirection === 'asc' ? 1 : -1
    return filtered.sort((a, b) => {
      if (sortField === 'amount') return (a.amount - b.amount) * direction
      if (sortField === 'description') return a.description.localeCompare(b.description) * direction
      return a.date.localeCompare(b.date) * direction
    })
  }, [transactions, search, typeFilter, categoryFilter, sortValue])

  function openAddForm() {
    setEditingTransaction(null)
    setFormOpen(true)
  }

  function openEditForm(transaction: Transaction) {
    setEditingTransaction(transaction)
    setFormOpen(true)
  }

  function handleFormSubmit(input: TransactionInput) {
    if (editingTransaction) {
      updateTransaction(editingTransaction.id, input)
    } else {
      addTransaction(input)
    }
    setFormOpen(false)
    setEditingTransaction(null)
  }

  function handleConfirmDelete() {
    if (deleteTarget) deleteTransaction(deleteTarget.id)
    setDeleteTarget(null)
  }

  function handleExportAll() {
    downloadCsv(buildCsvFilename('all'), transactionsToCsv(transactions))
  }

  function handleExportFiltered() {
    downloadCsv(buildCsvFilename('filtered'), transactionsToCsv(filteredTransactions))
  }

  const hasAnyTransactions = transactions.length > 0

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TransactionFilters
          search={search}
          onSearchChange={setSearch}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          sortValue={sortValue}
          onSortChange={setSortValue}
        />
        <div className="flex shrink-0 gap-3">
          <ExportMenu
            totalCount={transactions.length}
            filteredCount={filteredTransactions.length}
            onExportAll={handleExportAll}
            onExportFiltered={handleExportFiltered}
          />
          <Button type="button" onClick={openAddForm} className="shrink-0">
            <PlusIcon className="h-4 w-4" />
            Add transaction
          </Button>
        </div>
      </div>

      <Card>
        {filteredTransactions.length === 0 ? (
          <EmptyState
            icon={<ListIcon className="h-6 w-6" />}
            title={hasAnyTransactions ? 'No matching transactions' : 'No transactions yet'}
            description={
              hasAnyTransactions
                ? 'Try adjusting your search or filters.'
                : 'Add your first income or expense to get started.'
            }
            action={
              !hasAnyTransactions && (
                <Button type="button" onClick={openAddForm}>
                  Add your first transaction
                </Button>
              )
            }
          />
        ) : (
          <TransactionList
            transactions={filteredTransactions}
            onEdit={openEditForm}
            onDeleteRequest={setDeleteTarget}
          />
        )}
      </Card>

      <TransactionForm
        open={formOpen}
        transaction={editingTransaction}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete transaction"
        description={`Are you sure you want to delete "${deleteTarget?.description}"? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
