import { useMemo, useState } from 'react'
import { useTransactions } from '../hooks/useTransactions'
import { useBudgets } from '../hooks/useBudgets'
import { MonthSelector } from '../components/budgets/MonthSelector'
import { BudgetCard } from '../components/budgets/BudgetCard'
import { BudgetForm } from '../components/budgets/BudgetForm'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { TargetIcon, PlusIcon } from '../components/ui/icons'
import { formatCurrency, formatPercent } from '../lib/format'
import { monthKey } from '../lib/date'
import { getCategoriesByType } from '../data/categories'
import { getBudgetOverview, getBudgetProgress } from '../lib/budgets'
import type { Budget, BudgetInput } from '../types'

export function Budgets() {
  const { transactions } = useTransactions()
  const { budgets, addBudget, updateBudget, deleteBudget } = useBudgets()

  const [month, setMonth] = useState(() => monthKey(new Date()))
  const [formOpen, setFormOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Budget | null>(null)

  const monthBudgets = useMemo(() => budgets.filter((budget) => budget.month === month), [budgets, month])
  const progress = useMemo(
    () => getBudgetProgress(budgets, transactions, month),
    [budgets, transactions, month],
  )
  const overview = useMemo(() => getBudgetOverview(progress), [progress])

  const hasAvailableCategories = progress.length < getCategoriesByType('expense').length

  function openAddForm() {
    setEditingBudget(null)
    setFormOpen(true)
  }

  function openEditForm(budget: Budget) {
    setEditingBudget(budget)
    setFormOpen(true)
  }

  function handleFormSubmit(input: BudgetInput) {
    if (editingBudget) {
      updateBudget(editingBudget.id, input)
    } else {
      addBudget(input)
    }
    setFormOpen(false)
    setEditingBudget(null)
  }

  function handleConfirmDelete() {
    if (deleteTarget) deleteBudget(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <MonthSelector month={month} onChange={setMonth} />
        <Button
          type="button"
          onClick={openAddForm}
          disabled={!hasAvailableCategories}
          title={hasAvailableCategories ? undefined : 'Every expense category already has a budget this month'}
          className="shrink-0"
        >
          <PlusIcon className="h-4 w-4" />
          Add budget
        </Button>
      </div>

      {progress.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total budgeted</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              {formatCurrency(overview.totalBudgeted)}
            </p>
          </Card>
          <Card>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total spent</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              {formatCurrency(overview.totalSpent)}
            </p>
            <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
              {formatPercent(overview.percentage)} of budget
            </p>
          </Card>
          <Card>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Remaining</p>
            <p
              className={`mt-2 text-2xl font-semibold ${
                overview.totalRemaining < 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {formatCurrency(overview.totalRemaining)}
            </p>
          </Card>
        </div>
      )}

      {progress.length === 0 ? (
        <Card>
          <EmptyState
            icon={<TargetIcon className="h-6 w-6" />}
            title="No budgets for this month"
            description="Set a monthly spending limit for a category to start tracking your progress."
            action={
              <Button type="button" onClick={openAddForm}>
                Add your first budget
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {progress.map((item) => (
            <BudgetCard
              key={item.id}
              item={item}
              onEdit={() => {
                const budget = monthBudgets.find((candidate) => candidate.id === item.id)
                if (budget) openEditForm(budget)
              }}
              onDelete={() => {
                const budget = monthBudgets.find((candidate) => candidate.id === item.id)
                if (budget) setDeleteTarget(budget)
              }}
            />
          ))}
        </div>
      )}

      <BudgetForm
        open={formOpen}
        budget={editingBudget}
        month={month}
        existingBudgets={monthBudgets}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete budget"
        description={`Are you sure you want to delete this budget? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
