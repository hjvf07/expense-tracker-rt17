import { groupTransactions, groupLabel, type GroupBy } from '../lib/transactionGrouping'
import { formatCurrency } from '../lib/format'
import { useEffect, useMemo, useState } from 'react'
import { useTransactions } from '../hooks/useTransactions'
import { TransactionFilters, type SortValue, type TypeFilter } from '../components/transactions/TransactionFilters'
import { DateRangeFilter } from '../components/transactions/DateRangeFilter'
import { AmountRangeFilter } from '../components/transactions/AmountRangeFilter'
import { FilterSummary } from '../components/transactions/FilterSummary'
import { TransactionList } from '../components/transactions/TransactionList'
import { Pagination } from '../components/transactions/Pagination'
import { TransactionForm } from '../components/transactions/TransactionForm'
import { ExportMenu } from '../components/transactions/ExportMenu'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ListIcon, PlusIcon } from '../components/ui/icons'
import { getCategoryById } from '../data/categories'
import { buildCsvFilename, downloadCsv, transactionsToCsv } from '../lib/csv'
import { getTotals } from '../lib/stats'
import {
  getPresetDateRange,
  isDateWithinRange,
  isValidDateRange,
  type DateRange,
  type DateRangePreset,
} from '../lib/date'
import { isAmountWithinRange, isValidAmountRange, resolveAmountRange } from '../lib/amountRange'
import {
  DEFAULT_TRANSACTION_PREFERENCES,
  loadTransactionPreferences,
  saveTransactionPreferences,
} from '../lib/transactionPreferences'
import type { SortDirection, SortField, Transaction, TransactionInput } from '../types'

const DEFAULT_SORT: SortValue = DEFAULT_TRANSACTION_PREFERENCES.sortValue

/**
 * Resolves the active preset (or custom inputs) to the date range the
 * transaction list is actually filtered against. An invalid custom range
 * (start after end) degrades to "no date filter" rather than hiding every
 * transaction — the inline warning in DateRangeFilter tells the user why.
 */
function resolveEffectiveDateRange(preset: DateRangePreset, customStart: string, customEnd: string): DateRange {
  if (preset !== 'custom') return getPresetDateRange(preset)
  const range: DateRange = { start: customStart || null, end: customEnd || null }
  return isValidDateRange(range) ? range : { start: null, end: null }
}

export function Transactions() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useTransactions()

  const [initialPreferences] = useState(loadTransactionPreferences)

  const [groupBy, setGroupBy] = useState<GroupBy>(initialPreferences.groupBy)
  const [search, setSearch] = useState(initialPreferences.search)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>(initialPreferences.typeFilter)
  const [categoryFilter, setCategoryFilter] = useState(initialPreferences.categoryFilter)
  const [sortValue, setSortValue] = useState<SortValue>(initialPreferences.sortValue)

  const [datePreset, setDatePreset] = useState<DateRangePreset>(initialPreferences.datePreset)
  const [customStart, setCustomStart] = useState(initialPreferences.customStart)
  const [customEnd, setCustomEnd] = useState(initialPreferences.customEnd)

  const [amountMin, setAmountMin] = useState(initialPreferences.amountMin)
  const [amountMax, setAmountMax] = useState(initialPreferences.amountMax)

  // Pagination always starts on page 1 on open; only the page size itself is persisted.
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPreferences.pageSize)

  const [formOpen, setFormOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [duplicateSource, setDuplicateSource] = useState<Transaction | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null)

  const dateRangeInvalid =
    datePreset === 'custom' && !isValidDateRange({ start: customStart || null, end: customEnd || null })
  const amountRangeInvalid = !isValidAmountRange(amountMin, amountMax)

  const filteredTransactions = useMemo(() => {
    const [sortField, sortDirection] = sortValue.split('-') as [SortField, SortDirection]
    const query = search.trim().toLowerCase()
    const effectiveDateRange = resolveEffectiveDateRange(datePreset, customStart, customEnd)
    const effectiveAmountRange = resolveAmountRange(amountMin, amountMax)

    const filtered = transactions.filter((transaction) => {
      if (typeFilter !== 'all' && transaction.type !== typeFilter) return false
      if (categoryFilter !== 'all' && transaction.categoryId !== categoryFilter) return false
      if (!isDateWithinRange(transaction.date, effectiveDateRange)) return false
      if (!isAmountWithinRange(transaction.amount, effectiveAmountRange)) return false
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
  }, [transactions, search, typeFilter, categoryFilter, sortValue, datePreset, customStart, customEnd, amountMin, amountMax])

  const filteredTotals = useMemo(() => getTotals(filteredTransactions), [filteredTransactions])

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize))

  // Jumping back to page 1 whenever the matching set changes shape (new
  // filter, search or sort) avoids landing on a stale, now-irrelevant page.
  useEffect(() => {
    setPage(1)
  }, [search, typeFilter, categoryFilter, sortValue, datePreset, customStart, customEnd, amountMin, amountMax, groupBy])

  useEffect(() => {
    saveTransactionPreferences({
      search,
      typeFilter,
      categoryFilter,
      sortValue,
      datePreset,
      customStart,
      customEnd,
      amountMin,
      amountMax,
      groupBy,
      pageSize,
    })
  }, [
    search,
    typeFilter,
    categoryFilter,
    sortValue,
    datePreset,
    customStart,
    customEnd,
    amountMin,
    amountMax,
    pageSize,
    groupBy,
  ])

  // Clamp down if the current page no longer exists, e.g. after deleting the
  // last transaction on the last page.
  useEffect(() => {
    setPage((current) => Math.min(current, totalPages))
  }, [totalPages])

  const paginatedTransactions = useMemo(() => {
    const currentPage = Math.min(page, totalPages)
    const start = (currentPage - 1) * pageSize
    return filteredTransactions.slice(start, start + pageSize)
  }, [filteredTransactions, page, pageSize, totalPages])

  function openAddForm() {
    setEditingTransaction(null)
    setDuplicateSource(null)
    setFormOpen(true)
  }

  function openEditForm(transaction: Transaction) {
    setEditingTransaction(transaction)
    setDuplicateSource(null)
    setFormOpen(true)
  }

  function openDuplicateForm(transaction: Transaction) {
    setEditingTransaction(null)
    setDuplicateSource(transaction)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingTransaction(null)
    setDuplicateSource(null)
  }

  function handleFormSubmit(input: TransactionInput) {
    if (editingTransaction) {
      updateTransaction(editingTransaction.id, input)
    } else {
      addTransaction(input)
    }
    closeForm()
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

  function handleResetFilters() {
    setSearch('')
    setTypeFilter('all')
    setCategoryFilter('all')
    setSortValue(DEFAULT_SORT)
    setDatePreset('all')
    setCustomStart('')
    setCustomEnd('')
    setAmountMin('')
    setAmountMax('')
  }

  const hasAnyTransactions = transactions.length > 0
  const filtersAreDefault =
    search === '' &&
    typeFilter === 'all' &&
    categoryFilter === 'all' &&
    sortValue === DEFAULT_SORT &&
    datePreset === 'all' &&
    customStart === '' &&
    customEnd === '' &&
    amountMin === '' &&
    amountMax === ''

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-3">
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
          <label className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            Group by
            <select aria-label="Group by" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300" value={groupBy} onChange={(event) => setGroupBy(event.target.value as GroupBy)}>
              <option value="none">None</option>
              <option value="day">Day</option>
              <option value="month">Month</option>
            </select>
          </label>
          <DateRangeFilter
            preset={datePreset}
            onPresetChange={setDatePreset}
            customStart={customStart}
            onCustomStartChange={setCustomStart}
            customEnd={customEnd}
            onCustomEndChange={setCustomEnd}
            invalid={dateRangeInvalid}
          />
          <AmountRangeFilter
            min={amountMin}
            onMinChange={setAmountMin}
            max={amountMax}
            onMaxChange={setAmountMax}
            invalid={amountRangeInvalid}
          />
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={handleResetFilters}
            disabled={filtersAreDefault}
            className="shrink-0"
          >
            Reset filters
          </Button>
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

      {hasAnyTransactions && (
        <FilterSummary
          count={filteredTransactions.length}
          income={filteredTotals.income}
          expenses={filteredTotals.expenses}
        />
      )}

      <Card>
        {filteredTransactions.length === 0 ? (
          <EmptyState
            icon={<ListIcon className="h-6 w-6" />}
            title={hasAnyTransactions ? 'No matching transactions' : 'No transactions yet'}
            description={
              hasAnyTransactions
                ? 'Try adjusting your search, filters or date range.'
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
          <>
            {groupBy === 'none' ? (
            <TransactionList
              transactions={paginatedTransactions}
              onEdit={openEditForm}
              onDuplicate={openDuplicateForm}
              onDeleteRequest={setDeleteTarget}
            />
            ) : (
              <div className="flex flex-col gap-5">
                {groupTransactions(paginatedTransactions, groupBy).map((group, index) => {
                  const totals = getTotals(group.transactions)
                  return (
                    <section key={index} aria-label={groupLabel(group.key, groupBy)}>
                      <h2 className="mb-2 text-base font-semibold text-slate-800 dark:text-slate-100">{groupLabel(group.key, groupBy)}</h2>
                      <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                        <FilterSummary count={group.transactions.length} income={totals.income} expenses={totals.expenses} />
                        <span>Net balance {formatCurrency(totals.balance)}</span>
                      </div>
                      <TransactionList transactions={group.transactions} onEdit={openEditForm} onDuplicate={openDuplicateForm} onDeleteRequest={setDeleteTarget} />
                    </section>
                  )
                })}
              </div>
            )}
            <Pagination
              page={page}
              pageSize={pageSize}
              totalCount={filteredTransactions.length}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
              className="mt-4"
            />
          </>
        )}
      </Card>

      <TransactionForm
        open={formOpen}
        transaction={editingTransaction}
        duplicateFrom={duplicateSource}
        onClose={closeForm}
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
