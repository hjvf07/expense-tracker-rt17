import { selectClass } from './TransactionFilters'
import { AlertTriangleIcon } from '../ui/icons'

interface AmountRangeFilterProps {
  min: string
  onMinChange: (value: string) => void
  max: string
  onMaxChange: (value: string) => void
  /** True when either bound is invalid, negative, or min is greater than max. */
  invalid: boolean
}

export function AmountRangeFilter({ min, onMinChange, max, onMaxChange, invalid }: AmountRangeFilterProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-start">
      <div className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          value={min}
          onChange={(event) => onMinChange(event.target.value)}
          placeholder="Min"
          aria-label="Minimum amount"
          aria-invalid={invalid}
          className={`${selectClass} w-28`}
        />
        <span className="text-sm text-slate-400" aria-hidden="true">
          &ndash;
        </span>
        <input
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          value={max}
          onChange={(event) => onMaxChange(event.target.value)}
          placeholder="Max"
          aria-label="Maximum amount"
          aria-invalid={invalid}
          className={`${selectClass} w-28`}
        />
      </div>

      {invalid && (
        <p role="alert" className="flex items-center gap-1.5 text-sm text-amber-600 dark:text-amber-400 sm:self-center">
          <AlertTriangleIcon className="h-4 w-4 shrink-0" />
          Enter a valid, non-negative range with min no greater than max. Showing all amounts until this is fixed.
        </p>
      )}
    </div>
  )
}
