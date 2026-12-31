import { useEffect, useState, type FormEvent } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { getCategoriesByType } from '../../data/categories'
import { toISODate } from '../../lib/date'
import type { Transaction, TransactionInput, TransactionType } from '../../types'

interface TransactionFormProps {
  open: boolean
  transaction: Transaction | null
  duplicateFrom?: Transaction | null
  onClose: () => void
  onSubmit: (input: TransactionInput) => void
}

interface FormState {
  type: TransactionType
  amount: string
  categoryId: string
  description: string
  date: string
}

interface FormErrors {
  amount?: string
  categoryId?: string
  description?: string
  date?: string
}

function getInitialState(transaction: Transaction | null): FormState {
  if (transaction) {
    return {
      type: transaction.type,
      amount: String(transaction.amount),
      categoryId: transaction.categoryId,
      description: transaction.description,
      date: transaction.date,
    }
  }
  return {
    type: 'expense',
    amount: '',
    categoryId: '',
    description: '',
    date: toISODate(new Date()),
  }
}

export function TransactionForm({ open, transaction, duplicateFrom, onClose, onSubmit }: TransactionFormProps) {
  const prefillSource = transaction ?? duplicateFrom ?? null
  const [form, setForm] = useState<FormState>(() => getInitialState(prefillSource))
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    if (open) {
      setForm(getInitialState(prefillSource))
      setErrors({})
    }
  }, [open, prefillSource])

  const categories = getCategoriesByType(form.type)

  function handleTypeChange(type: TransactionType) {
    setForm((current) => ({ ...current, type, categoryId: '' }))
  }

  function validate(): FormErrors {
    const nextErrors: FormErrors = {}
    const amountValue = Number(form.amount)

    if (!form.amount.trim() || Number.isNaN(amountValue) || amountValue <= 0) {
      nextErrors.amount = 'Enter an amount greater than 0.'
    }
    if (!form.categoryId) {
      nextErrors.categoryId = 'Select a category.'
    }
    if (!form.description.trim()) {
      nextErrors.description = 'Enter a description.'
    }
    if (!form.date) {
      nextErrors.date = 'Select a date.'
    } else if (form.date > toISODate(new Date())) {
      nextErrors.date = 'Date cannot be in the future.'
    }

    return nextErrors
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      type: form.type,
      amount: Math.round(Number(form.amount) * 100) / 100,
      categoryId: form.categoryId,
      description: form.description.trim(),
      date: form.date,
    })
  }

  const inputClass =
    'w-full rounded-lg border px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition-colors focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white'

  return (
    <Modal
      open={open}
      title={transaction ? 'Edit transaction' : duplicateFrom ? 'Duplicate transaction' : 'Add transaction'}
      onClose={onClose}
    >
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {(['expense', 'income'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleTypeChange(type)}
              aria-pressed={form.type === type}
              className={`rounded-md py-2 text-sm font-medium capitalize transition-colors ${
                form.type === type
                  ? 'bg-white text-slate-900 shadow dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="amount" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Amount
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">$</span>
            <input
              id="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.amount}
              onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
              className={`${inputClass} border-slate-200 pl-7 dark:border-slate-700 ${errors.amount ? 'border-rose-400' : ''}`}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'amount-error' : undefined}
            />
          </div>
          {errors.amount && (
            <p id="amount-error" className="mt-1 text-sm text-rose-600 dark:text-rose-400">
              {errors.amount}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Category
          </label>
          <select
            id="category"
            value={form.categoryId}
            onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))}
            className={`${inputClass} border-slate-200 dark:border-slate-700 ${errors.categoryId ? 'border-rose-400' : ''}`}
            aria-invalid={Boolean(errors.categoryId)}
            aria-describedby={errors.categoryId ? 'category-error' : undefined}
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
            <p id="category-error" className="mt-1 text-sm text-rose-600 dark:text-rose-400">
              {errors.categoryId}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Description
          </label>
          <input
            id="description"
            type="text"
            placeholder="e.g. Weekly groceries"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            className={`${inputClass} border-slate-200 dark:border-slate-700 ${errors.description ? 'border-rose-400' : ''}`}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'description-error' : undefined}
          />
          {errors.description && (
            <p id="description-error" className="mt-1 text-sm text-rose-600 dark:text-rose-400">
              {errors.description}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="date" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Date
          </label>
          <input
            id="date"
            type="date"
            value={form.date}
            max={toISODate(new Date())}
            onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
            className={`${inputClass} border-slate-200 dark:border-slate-700 ${errors.date ? 'border-rose-400' : ''}`}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'date-error' : undefined}
          />
          {errors.date && (
            <p id="date-error" className="mt-1 text-sm text-rose-600 dark:text-rose-400">
              {errors.date}
            </p>
          )}
        </div>

        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{transaction ? 'Save changes' : 'Add transaction'}</Button>
        </div>
      </form>
    </Modal>
  )
}
