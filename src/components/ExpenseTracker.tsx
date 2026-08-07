import { Plus, Trash2, Receipt } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import type { WeeklyExpense } from '../types'
import { formatCurrencyPrecise, isInCurrentWeek } from '../utils/calculations'

interface Props {
  expenses: WeeklyExpense[]
  weekStartDay: number
  onChange: (expenses: WeeklyExpense[]) => void
}

export function ExpenseTracker({ expenses, weekStartDay, onChange }: Props) {
  const today = new Date().toISOString().split('T')[0]

  const thisWeekExpenses = expenses
    .filter((e) => isInCurrentWeek(e.date, weekStartDay))
    .sort((a, b) => b.date.localeCompare(a.date))

  const addExpense = () => {
    onChange([
      ...expenses,
      { id: uuidv4(), description: '', amount: 0, date: today },
    ])
  }

  const updateExpense = (id: string, patch: Partial<WeeklyExpense>) => {
    onChange(expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }

  const removeExpense = (id: string) => {
    onChange(expenses.filter((e) => e.id !== id))
  }

  return (
    <div className="rounded-2xl border border-border bg-surface-raised p-5">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold">This Week&apos;s Spending</h3>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            Log purchases to track your weekly budget
          </p>
        </div>
        <button
          type="button"
          onClick={addExpense}
          className="flex items-center gap-1 rounded-lg bg-accent/15 px-3 py-1.5 text-xs font-medium text-accent transition hover:bg-accent/25"
        >
          <Plus className="h-3.5 w-3.5" />
          Log expense
        </button>
      </div>

      {thisWeekExpenses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-8 text-center">
          <p className="text-sm text-text-muted">No expenses logged this week</p>
          <button
            type="button"
            onClick={addExpense}
            className="mt-2 text-sm text-accent hover:underline"
          >
            Add your first expense
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {thisWeekExpenses.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center gap-2 rounded-xl border border-border/50 bg-surface p-3"
            >
              <input
                type="text"
                placeholder="What did you buy?"
                value={expense.description}
                onChange={(e) =>
                  updateExpense(expense.id, { description: e.target.value })
                }
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-text-muted/50"
              />
              <input
                type="number"
                placeholder="0"
                value={expense.amount || ''}
                onChange={(e) =>
                  updateExpense(expense.id, { amount: Number(e.target.value) || 0 })
                }
                className="w-20 rounded-lg border border-border bg-surface-overlay px-2 py-1 font-mono text-sm outline-none focus:border-accent"
              />
              <input
                type="date"
                value={expense.date}
                onChange={(e) => updateExpense(expense.id, { date: e.target.value })}
                className="rounded-lg border border-border bg-surface-overlay px-2 py-1 text-xs outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={() => removeExpense(expense.id)}
                className="shrink-0 text-text-muted transition hover:text-danger"
                aria-label="Remove expense"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          <div className="flex justify-end pt-2">
            <p className="text-sm text-text-muted">
              Week total:{' '}
              <span className="font-mono font-semibold text-text">
                {formatCurrencyPrecise(
                  thisWeekExpenses.reduce((s, e) => s + e.amount, 0)
                )}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
