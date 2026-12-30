import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DateRangeFilter } from './DateRangeFilter'

function renderFilter(overrides: Partial<Parameters<typeof DateRangeFilter>[0]> = {}) {
  const props = {
    preset: 'all' as const,
    onPresetChange: vi.fn(),
    customStart: '',
    onCustomStartChange: vi.fn(),
    customEnd: '',
    onCustomEndChange: vi.fn(),
    invalid: false,
    ...overrides,
  }
  render(<DateRangeFilter {...props} />)
  return props
}

describe('DateRangeFilter', () => {
  it('lists every required preset option', () => {
    renderFilter()
    const select = screen.getByLabelText(/filter by date range/i)
    const labels = Array.from(select.querySelectorAll('option')).map((option) => option.textContent)
    expect(labels).toEqual(['All time', 'This month', 'Last month', 'Last 3 months', 'This year', 'Custom range'])
  })

  it('hides the custom date inputs unless "Custom range" is selected', () => {
    renderFilter({ preset: 'this-month' })
    expect(screen.queryByLabelText(/custom range start date/i)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/custom range end date/i)).not.toBeInTheDocument()
  })

  it('shows start and end date inputs when "Custom range" is selected', () => {
    renderFilter({ preset: 'custom' })
    expect(screen.getByLabelText(/custom range start date/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/custom range end date/i)).toBeInTheDocument()
  })

  it('calls onPresetChange when a different preset is chosen', async () => {
    const user = userEvent.setup()
    const props = renderFilter()

    await user.selectOptions(screen.getByLabelText(/filter by date range/i), 'this-year')

    expect(props.onPresetChange).toHaveBeenCalledWith('this-year')
  })

  it('calls onCustomStartChange / onCustomEndChange as the custom inputs change', async () => {
    const user = userEvent.setup()
    const props = renderFilter({ preset: 'custom' })

    await user.type(screen.getByLabelText(/custom range start date/i), '2026-06-01')
    await user.type(screen.getByLabelText(/custom range end date/i), '2026-06-30')

    expect(props.onCustomStartChange).toHaveBeenCalled()
    expect(props.onCustomEndChange).toHaveBeenCalled()
  })

  it('shows an inline warning only when the custom range is invalid', () => {
    renderFilter({ preset: 'custom', invalid: false })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    renderFilter({ preset: 'custom', invalid: true })
    expect(screen.getByRole('alert')).toHaveTextContent(/start date must be on or before end date/i)
  })

  it('never shows the warning for a non-custom preset even if invalid is true', () => {
    renderFilter({ preset: 'this-month', invalid: true })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
