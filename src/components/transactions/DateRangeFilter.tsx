import { DATE_RANGE_PRESET_OPTIONS, type DateRangePreset } from '../../lib/date'
import { selectClass } from './TransactionFilters'
import { AlertTriangleIcon } from '../ui/icons'

interface DateRangeFilterProps {
  preset: DateRangePreset
  onPresetChange: (value: DateRangePreset) => void
  customStart: string
  onCustomStartChange: (value: string) => void
  customEnd: string
  onCustomEndChange: (value: string) => void
  /** True when both custom bounds are set and start comes after end. */
  invalid: boolean
}

export function DateRangeFilter({
  preset,
  onPresetChange,
  customStart,
  onCustomStartChange,
  customEnd,
  onCustomEndChange,
  invalid,
}: DateRangeFilterProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-start">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <select
          value={preset}
          onChange={(event) => onPresetChange(event.target.value as DateRangePreset)}
          aria-label="Filter by date range"
          className={selectClass}
        >
          {DATE_RANGE_PRESET_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {preset === 'custom' && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={customStart}
              onChange={(event) => onCustomStartChange(event.target.value)}
              aria-label="Custom range start date"
              aria-invalid={invalid}
              className={selectClass}
            />
            <span className="text-sm text-slate-400" aria-hidden="true">
              &ndash;
            </span>
            <input
              type="date"
              value={customEnd}
              onChange={(event) => onCustomEndChange(event.target.value)}
              aria-label="Custom range end date"
              aria-invalid={invalid}
              className={selectClass}
            />
          </div>
        )}
      </div>

      {preset === 'custom' && invalid && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-sm text-amber-600 dark:text-amber-400 sm:self-center"
        >
          <AlertTriangleIcon className="h-4 w-4 shrink-0" />
          Start date must be on or before end date. Showing all dates until this is fixed.
        </p>
      )}
    </div>
  )
}
