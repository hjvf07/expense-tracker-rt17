import { addMonths, monthKey, monthLabel } from '../../lib/date'
import { ChevronLeftIcon, ChevronRightIcon } from '../ui/icons'

interface MonthSelectorProps {
  month: string
  onChange: (month: string) => void
}

function parseMonthKey(month: string): Date {
  const [year, monthIndex] = month.split('-').map(Number)
  return new Date(year, monthIndex - 1, 1)
}

export function MonthSelector({ month, onChange }: MonthSelectorProps) {
  const date = parseMonthKey(month)

  function shift(amount: number) {
    onChange(monthKey(addMonths(date, amount)))
  }

  return (
    <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
      <button
        type="button"
        onClick={() => shift(-1)}
        aria-label="Previous month"
        className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
      >
        <ChevronLeftIcon className="h-4 w-4" />
      </button>
      <span className="min-w-28 text-center text-sm font-medium text-slate-900 dark:text-white">
        {monthLabel(date)}
      </span>
      <button
        type="button"
        onClick={() => shift(1)}
        aria-label="Next month"
        className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
      >
        <ChevronRightIcon className="h-4 w-4" />
      </button>
    </div>
  )
}
