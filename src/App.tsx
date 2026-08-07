import { Wallet, RotateCcw } from 'lucide-react'
import { useBudgetState } from './hooks/useBudgetState'
import { WeeklyBudgetHero } from './components/WeeklyBudgetHero'
import { IncomeAllocationChart, WeeklySpendingChart } from './components/Charts'
import { DebtTracker } from './components/DebtTracker'
import { SavingsGoals } from './components/SavingsGoals'
import { ExpenseTracker } from './components/ExpenseTracker'
import { IncomeSetup } from './components/IncomeSetup'
import {
  calculateBudgetSummary,
  getAllocationSlices,
  getWeeklyHistory,
  formatCurrency,
} from './utils/calculations'

function App() {
  const { state, update, reset } = useBudgetState()
  const summary = calculateBudgetSummary(state)
  const slices = getAllocationSlices(state)
  const weeklyHistory = getWeeklyHistory(state)

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-border bg-surface-raised/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15">
              <Wallet className="h-5 w-5 text-accent" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">SpendLeft</h1>
              <p className="text-xs text-text-muted">Your weekly spending allowance</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (confirm('Reset all data to defaults? This cannot be undone.')) {
                reset()
              }
            }}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-text-muted transition hover:bg-surface-overlay hover:text-text"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 md:px-6 md:py-8">
        <WeeklyBudgetHero summary={summary} />

        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard
            label="Total Debt"
            value={formatCurrency(summary.totalDebt)}
            sub="Across all accounts"
            color="text-debt"
          />
          <StatCard
            label="Total Saved"
            value={formatCurrency(summary.totalSavings)}
            sub="Emergency + goals"
            color="text-savings"
          />
          <StatCard
            label="Monthly Free Cash"
            value={formatCurrency(summary.monthlyDiscretionary)}
            sub="After bills, debt & savings"
            color="text-accent"
          />
        </div>

        <ExpenseTracker
          expenses={state.weeklyExpenses}
          weekStartDay={state.weekStartDay}
          onChange={(weeklyExpenses) => update({ weeklyExpenses })}
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <IncomeAllocationChart slices={slices} monthlyIncome={state.monthlyIncome} />
          <WeeklySpendingChart history={weeklyHistory} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <DebtTracker
            debts={state.debts}
            onChange={(debts) => update({ debts })}
          />
          <SavingsGoals
            goals={state.savingsGoals}
            onChange={(savingsGoals) => update({ savingsGoals })}
          />
        </div>

        <IncomeSetup state={state} onChange={update} />
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-text-muted">
        Data saved locally in your browser · SpendLeft
      </footer>
    </div>
  )
}

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string
  value: string
  sub: string
  color: string
}) {
  return (
    <div className="rounded-xl border border-border bg-surface-raised px-4 py-3">
      <p className="text-xs text-text-muted">{label}</p>
      <p className={`font-mono text-xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-text-muted">{sub}</p>
    </div>
  )
}

export default App
