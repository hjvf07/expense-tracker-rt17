import { useEffect, useState, type FormEvent } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { getCategoriesByType } from '../../data/categories'
import { monthLabel } from '../../lib/date'
import type { Budget, BudgetInput } from '../../types'

interface BudgetFormProps {
  open: boolean
  budget: Budget | null
  month: string
  existingBudgets: Budget[]
  onClose: () => void
  onSubmit: (input: BudgetInput) => void
}

interface FormState {
  categoryId: string
  limit: string
}

interface FormErrors {
  categoryId?: string
  limit?: string
}

function getInitialState(budget: Budget | null): FormState {
  if (budget) {
    return { categoryId: budget.categoryId, limit: String(budget.limit) }
  }
  return { categoryId: '', limit: '' }
}

function parseMonthKey(month: string): Date {
  const [year, monthIndex] = month.split('-').map(Number)
  return new Date(year, monthIndex - 1, 1)
}

export function BudgetForm({ open, budget, month, existingBudgets, onClose, onSubmit }: BudgetFormProps) {
  const [form, setForm] = useState<FormState>(() => getInitialState(budget))
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    if (open) {
      setForm(getInitialState(budget))
      setErrors({})
    }
  }, [open, budget])

  const takenCategoryIds = new Set(
    existingBudgets.filter((existing) => existing.id !== budget?.id).map((existing) => existing.categoryId),
  )
  const categories = getCategoriesByType('expense').filter(
    (category) => category.id === budget?.categoryId || !takenCategoryIds.has(category.id),
  )

  function validate(): FormErrors {
    const nextErrors: FormErrors = {}
    const limitValue = Number(form.limit)

    if (!form.categoryId) {
      nextErrors.categoryId = 'Select a category.'
    }
    if (!form.limit.trim() || Number.isNaN(limitValue) || limitValue <= 0) {
      nextErrors.limit = 'Enter a budget amount greater than 0.'
    }

    return nextErrors
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      categoryId: form.categoryId,
      month,
      limit: Math.round(Number(form.limit) * 100) / 100,
    })
  }

  const inputClass =
    'w-full rounded-lg border px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition-colors focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white'

  return (
    <Modal open={open} title={budget ? 'Edit budget' : 'Add budget'} onClose={onClose}>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">Budget for {monthLabel(parseMonthKey(month))}</p>

        <div>
          <label htmlFor="budget-category" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Category
          </label>
          <select
            id="budget-category"
            value={form.categoryId}
            disabled={Boolean(budget)}
            onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))}
            className={`${inputClass} border-slate-200 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 ${errors.categoryId ? 'border-rose-400' : ''}`}
            aria-invalid={Boolean(errors.categoryId)}
            aria-describedby={errors.categoryId ? 'budget-category-error' : undefined}
          >
            <option value="" disabled>
              Select a category
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p id="budget-category-error" className="mt-1 text-sm text-rose-600 dark:text-rose-400">
              {errors.categoryId}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="budget-limit" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Monthly limit
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">$</span>
            <input
              id="budget-limit"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.limit}
              onChange={(event) => setForm((current) => ({ ...current, limit: event.target.value }))}
              className={`${inputClass} border-slate-200 pl-7 dark:border-slate-700 ${errors.limit ? 'border-rose-400' : ''}`}
              aria-invalid={Boolean(errors.limit)}
              aria-describedby={errors.limit ? 'budget-limit-error' : undefined}
            />
          </div>
          {errors.limit && (
            <p id="budget-limit-error" className="mt-1 text-sm text-rose-600 dark:text-rose-400">
              {errors.limit}
            </p>
          )}
        </div>

        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{budget ? 'Save changes' : 'Add budget'}</Button>
        </div>
      </form>
    </Modal>
  )
}
