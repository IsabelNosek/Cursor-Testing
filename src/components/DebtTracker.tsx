import { Plus, Trash2, TrendingDown } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import type { Debt } from '../types'
import {
  formatCurrency,
  formatDate,
  projectDebtPayoff,
} from '../utils/calculations'

interface Props {
  debts: Debt[]
  onChange: (debts: Debt[]) => void
}

export function DebtTracker({ debts, onChange }: Props) {
  const totalDebt = debts.reduce((s, d) => s + d.balance, 0)
  const totalMonthly = debts.reduce(
    (s, d) => s + d.minimumPayment + d.extraPayment,
    0
  )

  const addDebt = () => {
    onChange([
      ...debts,
      {
        id: uuidv4(),
        name: 'New Debt',
        balance: 0,
        interestRate: 0,
        minimumPayment: 0,
        extraPayment: 0,
      },
    ])
  }

  const updateDebt = (id: string, patch: Partial<Debt>) => {
    onChange(debts.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }

  const removeDebt = (id: string) => {
    onChange(debts.filter((d) => d.id !== id))
  }

  return (
    <div className="rounded-2xl border border-border bg-surface-raised p-5">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-debt" />
            <h3 className="text-sm font-semibold">Debt Payoff</h3>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            {formatCurrency(totalDebt)} total · {formatCurrency(totalMonthly)}/mo
          </p>
        </div>
        <button
          type="button"
          onClick={addDebt}
          className="flex items-center gap-1 rounded-lg bg-surface-overlay px-3 py-1.5 text-xs font-medium text-text-muted transition hover:bg-border hover:text-text"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>

      <div className="space-y-4">
        {debts.map((debt) => {
          const projection = projectDebtPayoff(debt)
          const initialBalance = debt.balance + debt.balance * 0.1
          const progress =
            initialBalance > 0
              ? Math.max(0, Math.min(100, ((initialBalance - debt.balance) / initialBalance) * 100))
              : 100

          return (
            <div
              key={debt.id}
              className="rounded-xl border border-border/50 bg-surface p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={debt.name}
                  onChange={(e) => updateDebt(debt.id, { name: e.target.value })}
                  className="bg-transparent text-sm font-semibold outline-none focus:underline"
                />
                <button
                  type="button"
                  onClick={() => removeDebt(debt.id)}
                  className="text-text-muted transition hover:text-danger"
                  aria-label="Remove debt"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mb-3">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-text-muted">Balance</span>
                  <span className="font-mono font-medium text-debt">
                    {formatCurrency(debt.balance)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-overlay">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-debt to-warning transition-all duration-500"
                    style={{ width: `${100 - progress}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <label className="space-y-1">
                  <span className="text-text-muted">Balance</span>
                  <input
                    type="number"
                    value={debt.balance || ''}
                    onChange={(e) =>
                      updateDebt(debt.id, { balance: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-lg border border-border bg-surface-overlay px-2 py-1.5 font-mono outline-none focus:border-accent"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-text-muted">APR %</span>
                  <input
                    type="number"
                    step="0.1"
                    value={debt.interestRate || ''}
                    onChange={(e) =>
                      updateDebt(debt.id, { interestRate: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-lg border border-border bg-surface-overlay px-2 py-1.5 font-mono outline-none focus:border-accent"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-text-muted">Min payment</span>
                  <input
                    type="number"
                    value={debt.minimumPayment || ''}
                    onChange={(e) =>
                      updateDebt(debt.id, { minimumPayment: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-lg border border-border bg-surface-overlay px-2 py-1.5 font-mono outline-none focus:border-accent"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-text-muted">Extra/mo</span>
                  <input
                    type="number"
                    value={debt.extraPayment || ''}
                    onChange={(e) =>
                      updateDebt(debt.id, { extraPayment: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-lg border border-border bg-surface-overlay px-2 py-1.5 font-mono outline-none focus:border-accent"
                  />
                </label>
              </div>

              {projection.monthsToPayoff > 0 && (
                <p className="mt-2 text-xs text-text-muted">
                  Debt-free by{' '}
                  <span className="font-medium text-accent">
                    {formatDate(projection.payoffDate)}
                  </span>{' '}
                  ({projection.monthsToPayoff} months)
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
