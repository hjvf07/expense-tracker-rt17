import { REPORT_PRESETS, type DateRange, type ReportPreset } from '../../lib/reports'

interface DateRangeSelectorProps {
  preset: ReportPreset
  range: DateRange
  onPresetChange: (preset: ReportPreset) => void
  onRangeChange: (range: DateRange) => void
  error?: string
}

const fieldClass =
  'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'

export function DateRangeSelector({ preset, range, onPresetChange, onRangeChange, error }: DateRangeSelectorProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <select
        value={preset}
        onChange={(event) => onPresetChange(event.target.value as ReportPreset)}
        aria-label="Report period"
        className={fieldClass}
      >
        {REPORT_PRESETS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {preset === 'custom' && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            From
            <input
              type="date"
              value={range.start}
              onChange={(event) => onRangeChange({ ...range, start: event.target.value })}
              aria-label="Start date"
              className={fieldClass}
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            To
            <input
              type="date"
              value={range.end}
              onChange={(event) => onRangeChange({ ...range, end: event.target.value })}
              aria-label="End date"
              className={fieldClass}
            />
          </label>
        </div>
      )}

      {error && <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  )
}
