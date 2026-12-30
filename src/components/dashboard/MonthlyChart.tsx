import { useState } from 'react'
import { Card } from '../ui/Card'
import { formatCurrency } from '../../lib/format'
import { niceCeiling, formatAxisValue } from '../../lib/chart'
import type { MonthlySummary } from '../../lib/stats'

interface MonthlyChartProps {
  data: MonthlySummary[]
  title?: string
  subtitle?: string
}

const TICK_FRACTIONS = [0, 0.25, 0.5, 0.75, 1]

export function MonthlyChart({ data, title = 'Income vs. expenses', subtitle = 'Last 6 months' }: MonthlyChartProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null)

  const maxValue = Math.max(1, ...data.flatMap((month) => [month.income, month.expenses]))
  const axisMax = niceCeiling(maxValue)

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
        <ul className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
          <li className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: 'var(--viz-income)' }}
              aria-hidden="true"
            />
            Income
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: 'var(--viz-expense)' }}
              aria-hidden="true"
            />
            Expenses
          </li>
        </ul>
      </div>

      <div className="mt-6 flex gap-3">
        <div className="flex h-52 flex-col justify-between pb-6 text-right text-xs text-slate-400 dark:text-slate-500">
          {TICK_FRACTIONS.slice()
            .reverse()
            .map((fraction) => (
              <span key={fraction}>{formatAxisValue(Math.round(axisMax * fraction))}</span>
            ))}
        </div>

        <div className="relative flex flex-1 items-stretch justify-between gap-1 sm:gap-3">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex h-52 flex-col justify-between pb-6">
            {TICK_FRACTIONS.map((fraction) => (
              <div
                key={fraction}
                className="h-px w-full"
                style={{ backgroundColor: 'var(--viz-grid)' }}
              />
            ))}
          </div>

          {data.map((month) => {
            const isActive = activeKey === month.key
            return (
              <div key={month.key} className="relative flex flex-1 flex-col items-center">
                <button
                  type="button"
                  className="flex h-52 w-full flex-col items-center justify-end gap-6 rounded-lg pb-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  onMouseEnter={() => setActiveKey(month.key)}
                  onMouseLeave={() => setActiveKey(null)}
                  onFocus={() => setActiveKey(month.key)}
                  onBlur={() => setActiveKey(null)}
                  aria-label={`${month.label}: income ${formatCurrency(month.income)}, expenses ${formatCurrency(month.expenses)}`}
                >
                  {isActive && (
                    <div className="absolute -top-2 z-10 -translate-y-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800">
                      <p className="font-semibold text-slate-900 dark:text-white">{month.label}</p>
                      <p style={{ color: 'var(--viz-income)' }}>Income {formatCurrency(month.income)}</p>
                      <p style={{ color: 'var(--viz-expense)' }}>Expenses {formatCurrency(month.expenses)}</p>
                    </div>
                  )}
                  <div className="flex h-full items-end gap-1" aria-hidden="true">
                    <span
                      className="w-3 rounded-t sm:w-4"
                      style={{
                        height: `${(month.income / axisMax) * 100}%`,
                        backgroundColor: 'var(--viz-income)',
                        opacity: activeKey && !isActive ? 0.45 : 1,
                      }}
                    />
                    <span
                      className="w-3 rounded-t sm:w-4"
                      style={{
                        height: `${(month.expenses / axisMax) * 100}%`,
                        backgroundColor: 'var(--viz-expense)',
                        opacity: activeKey && !isActive ? 0.45 : 1,
                      }}
                    />
                  </div>
                </button>
                <span className="absolute bottom-0 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {month.label.split(' ')[0]}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <table className="sr-only">
        <caption>Monthly income and expenses for {subtitle}</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Income</th>
            <th scope="col">Expenses</th>
          </tr>
        </thead>
        <tbody>
          {data.map((month) => (
            <tr key={month.key}>
              <th scope="row">{month.label}</th>
              <td>{formatCurrency(month.income)}</td>
              <td>{formatCurrency(month.expenses)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
