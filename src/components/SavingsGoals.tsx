import { Plus, Trash2, PiggyBank } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import type { SavingsGoal } from '../types'
import { formatCurrency } from '../utils/calculations'

interface Props {
  goals: SavingsGoal[]
  onChange: (goals: SavingsGoal[]) => void
}

export function SavingsGoals({ goals, onChange }: Props) {
  const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0)
  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0)

  const addGoal = () => {
    onChange([
      ...goals,
      {
        id: uuidv4(),
        name: 'New Goal',
        targetAmount: 1000,
        currentAmount: 0,
        monthlyContribution: 100,
      },
    ])
  }

  const updateGoal = (id: string, patch: Partial<SavingsGoal>) => {
    onChange(goals.map((g) => (g.id === id ? { ...g, ...patch } : g)))
  }

  const removeGoal = (id: string) => {
    onChange(goals.filter((g) => g.id !== id))
  }

  return (
    <div className="rounded-2xl border border-border bg-surface-raised p-5">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <PiggyBank className="h-4 w-4 text-savings" />
            <h3 className="text-sm font-semibold">Savings Goals</h3>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            {formatCurrency(totalSaved)} of {formatCurrency(totalTarget)} saved
          </p>
        </div>
        <button
          type="button"
          onClick={addGoal}
          className="flex items-center gap-1 rounded-lg bg-surface-overlay px-3 py-1.5 text-xs font-medium text-text-muted transition hover:bg-border hover:text-text"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>

      <div className="space-y-4">
        {goals.map((goal) => {
          const progress =
            goal.targetAmount > 0
              ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)
              : 0
          const monthsToGoal =
            goal.monthlyContribution > 0
              ? Math.ceil(
                  Math.max(0, goal.targetAmount - goal.currentAmount) /
                    goal.monthlyContribution
                )
              : -1

          return (
            <div
              key={goal.id}
              className="rounded-xl border border-border/50 bg-surface p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={goal.name}
                  onChange={(e) => updateGoal(goal.id, { name: e.target.value })}
                  className="bg-transparent text-sm font-semibold outline-none focus:underline"
                />
                <button
                  type="button"
                  onClick={() => removeGoal(goal.id)}
                  className="text-text-muted transition hover:text-danger"
                  aria-label="Remove goal"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mb-3">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-text-muted">Progress</span>
                  <span className="font-mono font-medium text-savings">
                    {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-overlay">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-savings to-accent transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-1 text-right text-xs text-text-muted">
                  {Math.round(progress)}%
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <label className="space-y-1">
                  <span className="text-text-muted">Target</span>
                  <input
                    type="number"
                    value={goal.targetAmount || ''}
                    onChange={(e) =>
                      updateGoal(goal.id, { targetAmount: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-lg border border-border bg-surface-overlay px-2 py-1.5 font-mono outline-none focus:border-accent"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-text-muted">Saved</span>
                  <input
                    type="number"
                    value={goal.currentAmount || ''}
                    onChange={(e) =>
                      updateGoal(goal.id, { currentAmount: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-lg border border-border bg-surface-overlay px-2 py-1.5 font-mono outline-none focus:border-accent"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-text-muted">Monthly</span>
                  <input
                    type="number"
                    value={goal.monthlyContribution || ''}
                    onChange={(e) =>
                      updateGoal(goal.id, {
                        monthlyContribution: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-border bg-surface-overlay px-2 py-1.5 font-mono outline-none focus:border-accent"
                  />
                </label>
              </div>

              {monthsToGoal > 0 && (
                <p className="mt-2 text-xs text-text-muted">
                  Goal reached in{' '}
                  <span className="font-medium text-savings">{monthsToGoal} months</span>
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
