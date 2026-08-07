import { useState, useEffect, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { BudgetState } from '../types'

const STORAGE_KEY = 'spendleft-budget-v1'

export const defaultBudgetState: BudgetState = {
  monthlyIncome: 5200,
  payFrequency: 'biweekly',
  weekStartDay: 1,
  fixedExpenses: [
    { id: uuidv4(), name: 'Rent', amount: 1400 },
    { id: uuidv4(), name: 'Utilities', amount: 120 },
    { id: uuidv4(), name: 'Phone & Internet', amount: 95 },
    { id: uuidv4(), name: 'Car Insurance', amount: 145 },
    { id: uuidv4(), name: 'Groceries (fixed)', amount: 350 },
    { id: uuidv4(), name: 'Subscriptions', amount: 45 },
  ],
  debts: [
    {
      id: uuidv4(),
      name: 'Student Loan',
      balance: 18500,
      interestRate: 5.2,
      minimumPayment: 280,
      extraPayment: 100,
    },
    {
      id: uuidv4(),
      name: 'Credit Card',
      balance: 3200,
      interestRate: 22.4,
      minimumPayment: 95,
      extraPayment: 150,
    },
    {
      id: uuidv4(),
      name: 'Car Loan',
      balance: 8200,
      interestRate: 4.9,
      minimumPayment: 265,
      extraPayment: 0,
    },
  ],
  savingsGoals: [
    {
      id: uuidv4(),
      name: 'Emergency Fund',
      targetAmount: 10000,
      currentAmount: 2800,
      monthlyContribution: 300,
    },
    {
      id: uuidv4(),
      name: 'Vacation Fund',
      targetAmount: 2500,
      currentAmount: 450,
      monthlyContribution: 150,
    },
  ],
  weeklyExpenses: [],
}

function loadState(): BudgetState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as BudgetState
  } catch {
    /* use defaults */
  }
  return defaultBudgetState
}

export function useBudgetState() {
  const [state, setState] = useState<BudgetState>(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const update = useCallback((patch: Partial<BudgetState>) => {
    setState((prev) => ({ ...prev, ...patch }))
  }, [])

  const reset = useCallback(() => {
    setState(defaultBudgetState)
  }, [])

  return { state, setState, update, reset }
}
