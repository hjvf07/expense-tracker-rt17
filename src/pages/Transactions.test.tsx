import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Transactions } from './Transactions'
import { renderWithProviders, buildTransaction } from '../test/test-utils'

function mockDownload() {
  const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:mock-url')
  const revokeObjectURL = vi.fn()
  window.URL.createObjectURL = createObjectURL
  window.URL.revokeObjectURL = revokeObjectURL
  const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  return { createObjectURL, revokeObjectURL, clickSpy }
}

async function readBlobText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(blob)
  })
}

describe('Transactions page', () => {
  it('renders seeded transactions', () => {
    renderWithProviders(<Transactions />, {
      initialTransactions: [
        buildTransaction({ id: '1', description: 'Weekly groceries', amount: 80 }),
        buildTransaction({ id: '2', description: 'Movie night', amount: 20, categoryId: 'entertainment' }),
      ],
    })

    expect(screen.getByText('Weekly groceries')).toBeInTheDocument()
    expect(screen.getByText('Movie night')).toBeInTheDocument()
  })

  it('shows an empty state when there are no transactions', () => {
    renderWithProviders(<Transactions />, { initialTransactions: [] })

    expect(screen.getByText(/no transactions yet/i)).toBeInTheDocument()
  })

  it('filters transactions by search text', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, {
      initialTransactions: [
        buildTransaction({ id: '1', description: 'Weekly groceries' }),
        buildTransaction({ id: '2', description: 'Movie night' }),
      ],
    })

    await user.type(screen.getByLabelText(/search transactions/i), 'movie')

    expect(screen.queryByText('Weekly groceries')).not.toBeInTheDocument()
    expect(screen.getByText('Movie night')).toBeInTheDocument()
  })

  it('adds a new transaction through the form', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, { initialTransactions: [] })

    await user.click(screen.getByRole('button', { name: /add transaction/i }))

    const dialog = screen.getByRole('dialog')
    await user.type(within(dialog).getByLabelText(/amount/i), '25')
    await user.selectOptions(within(dialog).getByLabelText(/category/i), 'food')
    await user.type(within(dialog).getByLabelText(/description/i), 'Coffee shop')
    await user.click(within(dialog).getByRole('button', { name: /add transaction/i }))

    expect(await screen.findByText('Coffee shop')).toBeInTheDocument()
  })

  it('deletes a transaction after confirming', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Transactions />, {
      initialTransactions: [buildTransaction({ id: '1', description: 'Weekly groceries' })],
    })

    await user.click(screen.getByRole('button', { name: /delete weekly groceries/i }))
    await user.click(screen.getByRole('button', { name: /^delete$/i }))

    expect(screen.queryByText('Weekly groceries')).not.toBeInTheDocument()
    expect(screen.getByText(/no transactions yet/i)).toBeInTheDocument()
  })

  describe('CSV export', () => {
    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('exports all transactions regardless of active filters', async () => {
      const user = userEvent.setup()
      const { createObjectURL, clickSpy } = mockDownload()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: '1', description: 'Weekly groceries' }),
          buildTransaction({ id: '2', description: 'Movie night', categoryId: 'entertainment' }),
        ],
      })

      await user.type(screen.getByLabelText(/search transactions/i), 'movie')
      await user.click(screen.getByRole('button', { name: /export csv/i }))
      await user.click(screen.getByRole('menuitem', { name: /export all transactions/i }))

      expect(createObjectURL).toHaveBeenCalledTimes(1)
      expect(clickSpy).toHaveBeenCalledTimes(1)

      const blob = createObjectURL.mock.calls[0][0] as Blob
      const text = await readBlobText(blob)
      expect(text).toContain('Weekly groceries')
      expect(text).toContain('Movie night')
    })

    it('exports only the currently filtered transactions', async () => {
      const user = userEvent.setup()
      const { createObjectURL, clickSpy } = mockDownload()
      renderWithProviders(<Transactions />, {
        initialTransactions: [
          buildTransaction({ id: '1', description: 'Weekly groceries' }),
          buildTransaction({ id: '2', description: 'Movie night', categoryId: 'entertainment' }),
        ],
      })

      await user.type(screen.getByLabelText(/search transactions/i), 'movie')
      await user.click(screen.getByRole('button', { name: /export csv/i }))
      await user.click(screen.getByRole('menuitem', { name: /export filtered results/i }))

      expect(createObjectURL).toHaveBeenCalledTimes(1)
      expect(clickSpy).toHaveBeenCalledTimes(1)

      const blob = createObjectURL.mock.calls[0][0] as Blob
      const text = await readBlobText(blob)
      expect(text).toContain('Movie night')
      expect(text).not.toContain('Weekly groceries')
    })

    it('disables export options when there is nothing to export', async () => {
      const user = userEvent.setup()
      mockDownload()
      renderWithProviders(<Transactions />, { initialTransactions: [] })

      await user.click(screen.getByRole('button', { name: /export csv/i }))

      expect(screen.getByRole('menuitem', { name: /export all transactions/i })).toBeDisabled()
      expect(screen.getByRole('menuitem', { name: /export filtered results/i })).toBeDisabled()
    })
  })
})
