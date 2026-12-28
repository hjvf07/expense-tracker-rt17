import type { ReactNode } from 'react'
import { Card } from '../ui/Card'
import { ArrowUpIcon, ArrowDownIcon } from '../ui/icons'

interface StatCardProps {
  label: string
  value: string
  icon: ReactNode
  accentVar: '--viz-income' | '--viz-expense' | '--viz-balance'
  delta?: {
    percent: number
    isGood: boolean
  }
}

export function StatCard({ label, value, icon, accentVar, delta }: StatCardProps) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <span
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: `color-mix(in srgb, var(${accentVar}) 15%, transparent)`, color: `var(${accentVar})` }}
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>
      <p className="text-2xl font-semibold text-slate-900 dark:text-white">{value}</p>
      {delta && (
        <p
          className={`flex items-center gap-1 text-sm font-medium ${
            delta.isGood
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          {delta.percent >= 0 ? (
            <ArrowUpIcon className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownIcon className="h-3.5 w-3.5" />
          )}
          {Math.abs(delta.percent).toFixed(1)}%
          <span className="font-normal text-slate-500 dark:text-slate-400">vs last month</span>
        </p>
      )}
    </Card>
  )
}
