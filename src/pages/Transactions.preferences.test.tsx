import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Transactions } from './Transactions'
import { renderWithProviders, buildTransaction } from '../test/test-utils'
import type { Transaction } from '../types'

const PREFERENCES_STORAGE_KEY = 'expense-tracker:transaction-preferences'

function buildManyTransactions(count: number): Transaction[] {
  return Array.from({ length: count }, (_, index) => {
    const n = index + 1
    const label = String(n).padStart(2, '0')
    return buildTransaction({
      id: `txn-${n}`,
      description: `Txn ${label}`,
      date: `2026-01-${label}`,
    })
  })
}

describe('transaction preferences persistence', () => {
  it('restores saved search, type, category, sort and page size on mount', () => {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        search: 'Txn 0',
        typeFilter: 'expense',
        categoryFilter: 'food',
        sortValue: 'amount-asc',
        datePreset: 'all',
        customStart: '',
        customEnd: '',
        pageSize: 10,
      }),
    )

    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(5) })

    expect(screen.getByLabelText<HTMLInputElement>(/search transactions/i).value).toBe('Txn 0')
    expect(screen.getByLabelText<HTMLSelectElement>(/filter by type/i).value).toBe('expense')
    expect(screen.getByLabelText<HTMLSelectElement>(/filter by category/i).value).toBe('food')
    expect(screen.getByLabelText<HTMLSelectElement>(/sort transactions/i).value).toBe('amount-asc')
    expect(screen.getByLabelText<HTMLSelectElement>(/transactions per page/i).value).toBe('10')
  })

  it('restores a saved custom date range, including the start and end dates', () => {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        search: '',
        typeFilter: 'all',
        categoryFilter: 'all',
        sortValue: 'date-desc',
        datePreset: 'custom',
        customStart: '2026-01-05',
        customEnd: '2026-01-10',
        pageSize: 25,
      }),
    )

    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(15) })

    expect(screen.getByLabelText<HTMLSelectElement>(/filter by date range/i).value).toBe('custom')
    expect(screen.getByLabelText<HTMLInputElement>(/custom range start date/i).value).toBe('2026-01-05')
    expect(screen.getByLabelText<HTMLInputElement>(/custom range end date/i).value).toBe('2026-01-10')
    expect(screen.getByText('6 transactions')).toBeInTheDocument()
  })

  it('restores a saved amount range', () => {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        search: '',
        typeFilter: 'all',
        categoryFilter: 'all',
        sortValue: 'date-desc',
        datePreset: 'all',
        customStart: '',
        customEnd: '',
        amountMin: '10',
        amountMax: '40',
        pageSize: 25,
      }),
    )

    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(5) })

    expect(screen.getByLabelText<HTMLInputElement>(/minimum amount/i).value).toBe('10')
    expect(screen.getByLabelText<HTMLInputElement>(/maximum amount/i).value).toBe('40')
  })

  it('always opens on page 1, even when a non-default page size was restored', () => {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ pageSize: 10 }))

    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(30) })

    expect(screen.getByLabelText<HTMLSelectElement>(/transactions per page/i).value).toBe('10')
    expect(screen.getByText('1–10')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /previous page/i })).toBeDisabled()
  })

  it('persists filter, sort, amount range and page size changes and restores them after remounting', async () => {
    const user = userEvent.setup()
    const fixtures = buildManyTransactions(30)
    renderWithProviders(<Transactions />, { initialTransactions: fixtures })

    await user.type(screen.getByLabelText(/search transactions/i), 'Txn 1')
    await user.selectOptions(screen.getByLabelText(/sort transactions/i), 'amount-asc')
    await user.type(screen.getByLabelText(/minimum amount/i), '10')
    await user.type(screen.getByLabelText(/maximum amount/i), '90')
    await user.selectOptions(screen.getByLabelText(/transactions per page/i), '10')

    cleanup()

    renderWithProviders(<Transactions />, { initialTransactions: fixtures })

    expect(screen.getByLabelText<HTMLInputElement>(/search transactions/i).value).toBe('Txn 1')
    expect(screen.getByLabelText<HTMLSelectElement>(/sort transactions/i).value).toBe('amount-asc')
    expect(screen.getByLabelText<HTMLInputElement>(/minimum amount/i).value).toBe('10')
    expect(screen.getByLabelText<HTMLInputElement>(/maximum amount/i).value).toBe('90')
    expect(screen.getByLabelText<HTMLSelectElement>(/transactions per page/i).value).toBe('10')
    // "Txn 1" matches exactly Txn 10-19 (10 results); landing on page 1 of that
    // restored set confirms pagination always reopens on page 1.
    expect(screen.getByText('1–10')).toBeInTheDocument()
  })

  it('Reset filters clears persisted filter preferences, including the amount range, but preserves the selected page size', async () => {
    const user = userEvent.setup()
    const fixtures = buildManyTransactions(30)
    renderWithProviders(<Transactions />, { initialTransactions: fixtures })

    await user.type(screen.getByLabelText(/search transactions/i), 'Txn 1')
    await user.type(screen.getByLabelText(/minimum amount/i), '10')
    await user.type(screen.getByLabelText(/maximum amount/i), '90')
    await user.selectOptions(screen.getByLabelText(/transactions per page/i), '10')
    // Switching to "income" leaves zero matches (fixtures are all "expense"),
    // which hides the per-page select — so it must be the last interaction.
    await user.selectOptions(screen.getByLabelText(/filter by type/i), 'income')

    await user.click(screen.getByRole('button', { name: /reset filters/i }))

    cleanup()
    renderWithProviders(<Transactions />, { initialTransactions: fixtures })

    expect(screen.getByLabelText<HTMLInputElement>(/search transactions/i).value).toBe('')
    expect(screen.getByLabelText<HTMLSelectElement>(/filter by type/i).value).toBe('all')
    expect(screen.getByLabelText<HTMLInputElement>(/minimum amount/i).value).toBe('')
    expect(screen.getByLabelText<HTMLInputElement>(/maximum amount/i).value).toBe('')
    expect(screen.getByLabelText<HTMLSelectElement>(/transactions per page/i).value).toBe('10')
  })

  it('falls back to defaults safely when the stored preferences are corrupted JSON', () => {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, '{this is not valid json')

    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(5) })

    expect(screen.getByLabelText<HTMLInputElement>(/search transactions/i).value).toBe('')
    expect(screen.getByLabelText<HTMLSelectElement>(/filter by type/i).value).toBe('all')
    expect(screen.getByLabelText<HTMLSelectElement>(/transactions per page/i).value).toBe('25')
    for (let n = 1; n <= 5; n++) {
      expect(screen.getByText(`Txn ${String(n).padStart(2, '0')}`)).toBeInTheDocument()
    }
  })

  it('ignores a stored category filter that no longer references a real category', () => {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({ categoryFilter: 'deleted-category-id' }),
    )

    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(5) })

    expect(screen.getByLabelText<HTMLSelectElement>(/filter by category/i).value).toBe('all')
    for (let n = 1; n <= 5; n++) {
      expect(screen.getByText(`Txn ${String(n).padStart(2, '0')}`)).toBeInTheDocument()
    }
  })

  it('ignores an unsupported stored page size', () => {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ pageSize: 999 }))

    renderWithProviders(<Transactions />, { initialTransactions: buildManyTransactions(5) })

    expect(screen.getByLabelText<HTMLSelectElement>(/transactions per page/i).value).toBe('25')
  })
})
