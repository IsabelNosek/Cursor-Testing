import { formatCurrency, formatCurrencyPrecise } from '../utils/calculations'
import type { BudgetSummary } from '../types'

interface Props {
  summary: BudgetSummary
}

export function WeeklyBudgetHero({ summary }: Props) {
  const {
    weeklyBudget,
    weeklySpent,
    weeklyRemaining,
    weeklyPercentUsed,
    daysLeftInWeek,
    dailyAllowance,
  } = summary

  const isOverBudget = weeklyRemaining <= 0 && weeklySpent > weeklyBudget
  const isLow = weeklyRemaining > 0 && weeklyRemaining < weeklyBudget * 0.2

  const statusColor = isOverBudget
    ? 'text-danger'
    : isLow
      ? 'text-warning'
      : 'text-accent'

  const ringColor = isOverBudget ? '#f87171' : isLow ? '#fbbf24' : '#34d399'
  const circumference = 2 * Math.PI * 88
  const strokeDashoffset = circumference - (weeklyPercentUsed / 100) * circumference

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-surface-raised p-6 md:p-8">
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/5 blur-3xl" />
      <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-savings/5 blur-3xl" />

      <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="mb-1 text-sm font-medium uppercase tracking-wider text-text-muted">
            Left to spend this week
          </p>
          <p className={`font-mono text-5xl font-bold tracking-tight md:text-6xl ${statusColor}`}>
            {formatCurrency(weeklyRemaining)}
          </p>
          <p className="mt-3 text-text-muted">
            of {formatCurrency(weeklyBudget)} weekly budget
            {isOverBudget && (
              <span className="ml-2 text-danger">
                ({formatCurrency(weeklySpent - weeklyBudget)} over)
              </span>
            )}
          </p>

          <div className="mt-6 flex flex-wrap gap-4">
            <div className="rounded-xl bg-surface-overlay px-4 py-3">
              <p className="text-xs text-text-muted">Spent so far</p>
              <p className="font-mono text-lg font-semibold">{formatCurrency(weeklySpent)}</p>
            </div>
            <div className="rounded-xl bg-surface-overlay px-4 py-3">
              <p className="text-xs text-text-muted">Daily allowance</p>
              <p className="font-mono text-lg font-semibold">
                {formatCurrencyPrecise(dailyAllowance)}
                <span className="text-sm font-normal text-text-muted"> /day</span>
              </p>
            </div>
            <div className="rounded-xl bg-surface-overlay px-4 py-3">
              <p className="text-xs text-text-muted">Days left</p>
              <p className="font-mono text-lg font-semibold">{daysLeftInWeek}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="relative h-48 w-48">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke="#243044"
                strokeWidth="12"
              />
              <circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke={ringColor}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-bold">
                {Math.round(weeklyPercentUsed)}%
              </span>
              <span className="text-xs text-text-muted">used</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
