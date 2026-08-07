import { Plus, Trash2, Settings, DollarSign } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import type { BudgetState, FixedExpense } from '../types'
import { formatCurrency } from '../utils/calculations'

interface Props {
  state: BudgetState
  onChange: (patch: Partial<BudgetState>) => void
}

export function IncomeSetup({ state, onChange }: Props) {
  const totalFixed = state.fixedExpenses.reduce((s, e) => s + e.amount, 0)

  const addExpense = () => {
    onChange({
      fixedExpenses: [
        ...state.fixedExpenses,
        { id: uuidv4(), name: 'New Bill', amount: 0 },
      ],
    })
  }

  const updateExpense = (id: string, patch: Partial<FixedExpense>) => {
    onChange({
      fixedExpenses: state.fixedExpenses.map((e) =>
        e.id === id ? { ...e, ...patch } : e
      ),
    })
  }

  const removeExpense = (id: string) => {
    onChange({
      fixedExpenses: state.fixedExpenses.filter((e) => e.id !== id),
    })
  }

  return (
    <div className="rounded-2xl border border-border bg-surface-raised p-5">
      <div className="mb-4 flex items-center gap-2">
        <Settings className="h-4 w-4 text-text-muted" />
        <h3 className="text-sm font-semibold">Income & Fixed Bills</h3>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-xs text-text-muted">
            <DollarSign className="h-3 w-3" />
            Monthly take-home pay
          </span>
          <input
            type="number"
            value={state.monthlyIncome || ''}
            onChange={(e) =>
              onChange({ monthlyIncome: Number(e.target.value) || 0 })
            }
            className="w-full rounded-xl border border-border bg-surface px-4 py-3 font-mono text-lg font-semibold outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs text-text-muted">Pay frequency</span>
          <select
            value={state.payFrequency}
            onChange={(e) =>
              onChange({
                payFrequency: e.target.value as BudgetState['payFrequency'],
              })
            }
            className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus:border-accent"
          >
            <option value="monthly">Monthly</option>
            <option value="biweekly">Bi-weekly</option>
            <option value="weekly">Weekly</option>
          </select>
        </label>
      </div>

      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs text-text-muted">
          Fixed monthly bills · {formatCurrency(totalFixed)}/mo
        </p>
        <button
          type="button"
          onClick={addExpense}
          className="flex items-center gap-1 text-xs text-accent hover:underline"
        >
          <Plus className="h-3 w-3" />
          Add bill
        </button>
      </div>

      <div className="space-y-2">
        {state.fixedExpenses.map((expense) => (
          <div
            key={expense.id}
            className="flex items-center gap-2 rounded-xl border border-border/50 bg-surface p-2.5"
          >
            <input
              type="text"
              value={expense.name}
              onChange={(e) => updateExpense(expense.id, { name: e.target.value })}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
            <input
              type="number"
              value={expense.amount || ''}
              onChange={(e) =>
                updateExpense(expense.id, { amount: Number(e.target.value) || 0 })
              }
              className="w-24 rounded-lg border border-border bg-surface-overlay px-2 py-1 font-mono text-sm outline-none focus:border-accent"
            />
            <button
              type="button"
              onClick={() => removeExpense(expense.id)}
              className="text-text-muted transition hover:text-danger"
              aria-label="Remove bill"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
