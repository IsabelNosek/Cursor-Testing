import type { BudgetState, BudgetSummary, Debt, DebtProjection, AllocationSlice } from '../types'

const WEEKS_PER_MONTH = 4.33

export function getWeekStart(date: Date, weekStartDay = 1): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const day = d.getDay()
  const diff = (day - weekStartDay + 7) % 7
  d.setDate(d.getDate() - diff)
  return d
}

export function getWeekEnd(weekStart: Date): Date {
  const end = new Date(weekStart)
  end.setDate(end.getDate() + 6)
  end.setHours(23, 59, 59, 999)
  return end
}

export function isInCurrentWeek(dateStr: string, weekStartDay = 1): boolean {
  const date = new Date(dateStr + 'T12:00:00')
  const now = new Date()
  const weekStart = getWeekStart(now, weekStartDay)
  const weekEnd = getWeekEnd(weekStart)
  return date >= weekStart && date <= weekEnd
}

export function getDaysLeftInWeek(weekStartDay = 1): number {
  const now = new Date()
  const weekEnd = getWeekEnd(getWeekStart(now, weekStartDay))
  const msLeft = weekEnd.getTime() - now.getTime()
  return Math.max(1, Math.ceil(msLeft / (1000 * 60 * 60 * 24)))
}

export function calculateBudgetSummary(state: BudgetState): BudgetSummary {
  const totalFixedExpenses = state.fixedExpenses.reduce((s, e) => s + e.amount, 0)
  const totalDebtPayments = state.debts.reduce(
    (s, d) => s + d.minimumPayment + d.extraPayment,
    0
  )
  const totalSavingsContributions = state.savingsGoals.reduce(
    (s, g) => s + g.monthlyContribution,
    0
  )

  const monthlyDiscretionary =
    state.monthlyIncome -
    totalFixedExpenses -
    totalDebtPayments -
    totalSavingsContributions

  const weeklyBudget = Math.max(0, monthlyDiscretionary / WEEKS_PER_MONTH)

  const weeklySpent = state.weeklyExpenses
    .filter((e) => isInCurrentWeek(e.date, state.weekStartDay))
    .reduce((s, e) => s + e.amount, 0)

  const weeklyRemaining = Math.max(0, weeklyBudget - weeklySpent)
  const weeklyPercentUsed =
    weeklyBudget > 0 ? Math.min(100, (weeklySpent / weeklyBudget) * 100) : 0

  const totalDebt = state.debts.reduce((s, d) => s + d.balance, 0)
  const totalSavings = state.savingsGoals.reduce((s, g) => s + g.currentAmount, 0)
  const daysLeftInWeek = getDaysLeftInWeek(state.weekStartDay)
  const dailyAllowance = weeklyRemaining / daysLeftInWeek

  return {
    monthlyTakeHome: state.monthlyIncome,
    totalFixedExpenses,
    totalDebtPayments,
    totalSavingsContributions,
    monthlyDiscretionary,
    weeklyBudget,
    weeklySpent,
    weeklyRemaining,
    weeklyPercentUsed,
    totalDebt,
    totalSavings,
    daysLeftInWeek,
    dailyAllowance,
  }
}

export function getAllocationSlices(state: BudgetState): AllocationSlice[] {
  const summary = calculateBudgetSummary(state)
  const discretionary = Math.max(0, summary.monthlyDiscretionary)

  return [
    { name: 'Bills & Fixed', value: summary.totalFixedExpenses, color: '#8b9cb3' },
    { name: 'Debt Payments', value: summary.totalDebtPayments, color: '#fb7185' },
    { name: 'Savings', value: summary.totalSavingsContributions, color: '#60a5fa' },
    { name: 'Weekly Spending', value: discretionary, color: '#34d399' },
  ].filter((s) => s.value > 0)
}

export function projectDebtPayoff(debt: Debt): DebtProjection {
  let balance = debt.balance
  const monthlyRate = debt.interestRate / 100 / 12
  const monthlyPayment = debt.minimumPayment + debt.extraPayment
  let months = 0
  let totalInterest = 0
  const maxMonths = 600

  while (balance > 0.01 && months < maxMonths) {
    const interest = balance * monthlyRate
    totalInterest += interest
    balance = balance + interest - monthlyPayment
    months++
    if (monthlyPayment <= balance * monthlyRate && balance > 0) {
      months = maxMonths
      break
    }
  }

  const payoffDate = new Date()
  payoffDate.setMonth(payoffDate.getMonth() + months)

  return {
    id: debt.id,
    name: debt.name,
    monthsToPayoff: months >= maxMonths ? -1 : months,
    payoffDate,
    totalInterest,
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatCurrencyPrecise(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export function getWeeklyHistory(
  state: BudgetState,
  weeks = 4
): { week: string; spent: number; budget: number }[] {
  const summary = calculateBudgetSummary(state)
  const history: { week: string; spent: number; budget: number }[] = []

  for (let i = weeks - 1; i >= 0; i--) {
    const ref = new Date()
    ref.setDate(ref.getDate() - i * 7)
    const weekStart = getWeekStart(ref, state.weekStartDay)

    const spent = state.weeklyExpenses
      .filter((e) => {
        const d = new Date(e.date + 'T12:00:00')
        const ws = getWeekStart(d, state.weekStartDay)
        return ws.getTime() === weekStart.getTime()
      })
      .reduce((s, e) => s + e.amount, 0)

    const label =
      i === 0
        ? 'This Week'
        : weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

    history.push({ week: label, spent, budget: summary.weeklyBudget })
  }

  return history
}
