import { useMemo } from 'react'
import { useTransactions } from '../hooks/useTransactions'
import { useBudgets } from '../hooks/useBudgets'
import { StatCard } from '../components/dashboard/StatCard'
import { MonthlyChart } from '../components/dashboard/MonthlyChart'
import { CategoryBreakdown } from '../components/dashboard/CategoryBreakdown'
import { BudgetOverview } from '../components/dashboard/BudgetOverview'
import { RecentTransactions } from '../components/dashboard/RecentTransactions'
import { WalletIcon, ArrowUpIcon, ArrowDownIcon } from '../components/ui/icons'
import { formatCurrency } from '../lib/format'
import { monthKey } from '../lib/date'
import { getBudgetProgress } from '../lib/budgets'
import {
  getTotals,
  getMonthlySummaries,
  getCategoryBreakdown,
  getRecentTransactions,
} from '../lib/stats'

function percentChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100
  return ((current - previous) / previous) * 100
}

export function Dashboard() {
  const { transactions } = useTransactions()
  const { budgets } = useBudgets()

  const totals = useMemo(() => getTotals(transactions), [transactions])
  const monthlySummaries = useMemo(() => getMonthlySummaries(transactions, 6), [transactions])
  const currentMonthKey = monthKey(new Date())
  const currentMonthExpenses = useMemo(() => {
    return transactions.filter(
      (transaction) => transaction.type === 'expense' && transaction.date.slice(0, 7) === currentMonthKey,
    )
  }, [transactions, currentMonthKey])
  const categoryBreakdown = useMemo(
    () => getCategoryBreakdown(currentMonthExpenses, 'expense'),
    [currentMonthExpenses],
  )
  const budgetProgress = useMemo(
    () => getBudgetProgress(budgets, transactions, currentMonthKey),
    [budgets, transactions, currentMonthKey],
  )
  const recentTransactions = useMemo(() => getRecentTransactions(transactions, 6), [transactions])

  const [previousMonth, currentMonth] = monthlySummaries.slice(-2)
  const incomeDelta = currentMonth
    ? percentChange(currentMonth.income, previousMonth?.income ?? 0)
    : 0
  const expenseDelta = currentMonth
    ? percentChange(currentMonth.expenses, previousMonth?.expenses ?? 0)
    : 0
  const balanceDelta = currentMonth
    ? percentChange(
        currentMonth.income - currentMonth.expenses,
        (previousMonth?.income ?? 0) - (previousMonth?.expenses ?? 0),
      )
    : 0

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Current balance"
          value={formatCurrency(totals.balance)}
          icon={<WalletIcon className="h-5 w-5" />}
          accentVar="--viz-balance"
          delta={{ percent: balanceDelta, isGood: balanceDelta >= 0 }}
        />
        <StatCard
          label="Total income"
          value={formatCurrency(totals.income)}
          icon={<ArrowUpIcon className="h-5 w-5" />}
          accentVar="--viz-income"
          delta={{ percent: incomeDelta, isGood: incomeDelta >= 0 }}
        />
        <StatCard
          label="Total expenses"
          value={formatCurrency(totals.expenses)}
          icon={<ArrowDownIcon className="h-5 w-5" />}
          accentVar="--viz-expense"
          delta={{ percent: expenseDelta, isGood: expenseDelta <= 0 }}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <MonthlyChart data={monthlySummaries} />
        </div>
        <div className="lg:col-span-2">
          <CategoryBreakdown items={categoryBreakdown} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <RecentTransactions transactions={recentTransactions} />
        </div>
        <div className="lg:col-span-2">
          <BudgetOverview progress={budgetProgress} />
        </div>
      </div>
    </div>
  )
}
