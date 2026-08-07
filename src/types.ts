export type PayFrequency = 'monthly' | 'biweekly' | 'weekly'

export interface FixedExpense {
  id: string
  name: string
  amount: number
}

export interface Debt {
  id: string
  name: string
  balance: number
  interestRate: number
  minimumPayment: number
  extraPayment: number
}

export interface SavingsGoal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  monthlyContribution: number
}

export interface WeeklyExpense {
  id: string
  description: string
  amount: number
  date: string
}

export interface BudgetState {
  monthlyIncome: number
  payFrequency: PayFrequency
  fixedExpenses: FixedExpense[]
  debts: Debt[]
  savingsGoals: SavingsGoal[]
  weeklyExpenses: WeeklyExpense[]
  weekStartDay: number
}

export interface BudgetSummary {
  monthlyTakeHome: number
  totalFixedExpenses: number
  totalDebtPayments: number
  totalSavingsContributions: number
  monthlyDiscretionary: number
  weeklyBudget: number
  weeklySpent: number
  weeklyRemaining: number
  weeklyPercentUsed: number
  totalDebt: number
  totalSavings: number
  daysLeftInWeek: number
  dailyAllowance: number
}

export interface AllocationSlice {
  name: string
  value: number
  color: string
}

export interface DebtProjection {
  id: string
  name: string
  monthsToPayoff: number
  payoffDate: Date
  totalInterest: number
}
