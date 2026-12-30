import { useMemo, useState } from 'react'
import { useTransactions } from '../hooks/useTransactions'
import { useBudgets } from '../hooks/useBudgets'
import { DateRangeSelector } from '../components/reports/DateRangeSelector'
import { BudgetComparisonList } from '../components/reports/BudgetComparisonList'
import { MonthlyChart } from '../components/dashboard/MonthlyChart'
import { CategoryBreakdown } from '../components/dashboard/CategoryBreakdown'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { DownloadIcon, TrendingUpIcon } from '../components/ui/icons'
import { formatCurrency, formatPercent } from '../lib/format'
import { formatDisplayDate } from '../lib/date'
import { buildReportCsvFilename, downloadCsv, transactionsToCsv } from '../lib/csv'
import { getCategoryBreakdown } from '../lib/stats'
import {
  filterTransactionsByRange,
  getPresetRange,
  getReportBudgetComparison,
  getReportSummary,
  getReportTrend,
  isValidDateRange,
  type DateRange,
  type ReportPreset,
} from '../lib/reports'

export function Reports() {
  const { transactions } = useTransactions()
  const { budgets } = useBudgets()

  const [preset, setPreset] = useState<ReportPreset>('this-month')
  const [customRange, setCustomRange] = useState<DateRange>(() => getPresetRange('this-month'))

  const range = preset === 'custom' ? customRange : getPresetRange(preset)
  const rangeValid = isValidDateRange(range)

  function handlePresetChange(next: ReportPreset) {
    if (next === 'custom' && preset !== 'custom') {
      setCustomRange(range)
    }
    setPreset(next)
  }

  const filteredTransactions = useMemo(
    () => (rangeValid ? filterTransactionsByRange(transactions, range) : []),
    [transactions, range, rangeValid],
  )

  const summary = useMemo(() => getReportSummary(filteredTransactions), [filteredTransactions])
  const trend = useMemo(
    () => (rangeValid ? getReportTrend(filteredTransactions, range) : []),
    [filteredTransactions, range, rangeValid],
  )
  const categoryBreakdown = useMemo(
    () => getCategoryBreakdown(filteredTransactions, 'expense'),
    [filteredTransactions],
  )
  const budgetComparison = useMemo(
    () => (rangeValid ? getReportBudgetComparison(budgets, transactions, range) : []),
    [budgets, transactions, range, rangeValid],
  )

  const periodLabel = rangeValid
    ? `${formatDisplayDate(range.start)} – ${formatDisplayDate(range.end)}`
    : undefined

  function handleExport() {
    downloadCsv(buildReportCsvFilename(range.start, range.end), transactionsToCsv(filteredTransactions))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <DateRangeSelector
          preset={preset}
          range={range}
          onPresetChange={handlePresetChange}
          onRangeChange={setCustomRange}
          error={rangeValid ? undefined : 'Start date must be on or before the end date.'}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={handleExport}
          disabled={!rangeValid || filteredTransactions.length === 0}
          className="shrink-0"
        >
          <DownloadIcon className="h-4 w-4" />
          Export CSV ({filteredTransactions.length})
        </Button>
      </div>

      {!rangeValid ? (
        <Card>
          <EmptyState
            icon={<TrendingUpIcon className="h-6 w-6" />}
            title="Invalid date range"
            description="Choose a start date that is on or before the end date to see your report."
          />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total income</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                {formatCurrency(summary.income)}
              </p>
            </Card>
            <Card>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total expenses</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                {formatCurrency(summary.expenses)}
              </p>
            </Card>
            <Card>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Net savings</p>
              <p
                className={`mt-2 text-2xl font-semibold ${
                  summary.net < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                }`}
              >
                {formatCurrency(summary.net)}
              </p>
            </Card>
            <Card>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Savings rate</p>
              <p
                className={`mt-2 text-2xl font-semibold ${
                  summary.savingsRate < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                }`}
              >
                {formatPercent(summary.savingsRate)}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <MonthlyChart data={trend} subtitle={periodLabel} />
            </div>
            <div className="lg:col-span-2">
              <CategoryBreakdown
                items={categoryBreakdown}
                subtitle={periodLabel}
                emptyTitle="No expenses in this period"
                emptyDescription="Expenses in the selected date range will appear here, grouped by category."
              />
            </div>
          </div>

          <BudgetComparisonList items={budgetComparison} />
        </>
      )}
    </div>
  )
}
