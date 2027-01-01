import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AmountRangeFilter } from './AmountRangeFilter'

function renderFilter(overrides: Partial<Parameters<typeof AmountRangeFilter>[0]> = {}) {
  const props = {
    min: '',
    onMinChange: vi.fn(),
    max: '',
    onMaxChange: vi.fn(),
    invalid: false,
    ...overrides,
  }
  render(<AmountRangeFilter {...props} />)
  return props
}

describe('AmountRangeFilter', () => {
  it('renders minimum and maximum amount inputs', () => {
    renderFilter()
    expect(screen.getByLabelText(/minimum amount/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/maximum amount/i)).toBeInTheDocument()
  })

  it('calls onMinChange / onMaxChange as the inputs change', async () => {
    const user = userEvent.setup()
    const props = renderFilter()

    await user.type(screen.getByLabelText(/minimum amount/i), '10')
    await user.type(screen.getByLabelText(/maximum amount/i), '50')

    expect(props.onMinChange).toHaveBeenCalled()
    expect(props.onMaxChange).toHaveBeenCalled()
  })

  it('shows an inline warning only when the range is invalid', () => {
    renderFilter({ invalid: false })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    renderFilter({ invalid: true })
    expect(screen.getByRole('alert')).toHaveTextContent(/enter a valid, non-negative range/i)
  })

  it('marks both inputs as aria-invalid when the range is invalid', () => {
    renderFilter({ invalid: true })
    expect(screen.getByLabelText(/minimum amount/i)).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText(/maximum amount/i)).toHaveAttribute('aria-invalid', 'true')
  })
})
