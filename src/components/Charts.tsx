import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'
import type { AllocationSlice } from '../types'
import { formatCurrency } from '../utils/calculations'

interface IncomeChartProps {
  slices: AllocationSlice[]
  monthlyIncome: number
}

export function IncomeAllocationChart({ slices, monthlyIncome }: IncomeChartProps) {
  return (
    <div className="rounded-2xl border border-border bg-surface-raised p-5">
      <h3 className="mb-1 text-sm font-semibold">Where Your Paycheck Goes</h3>
      <p className="mb-4 text-xs text-text-muted">
        Monthly breakdown of {formatCurrency(monthlyIncome)}
      </p>

      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={slices}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
            >
              {slices.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatCurrency(Number(value))}
              contentStyle={{
                background: '#1a2332',
                border: '1px solid #2d3f56',
                borderRadius: '8px',
                color: '#e8edf4',
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="w-full space-y-2 sm:w-auto sm:min-w-[180px]">
          {slices.map((slice) => (
            <div key={slice.name} className="flex items-center justify-between gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="text-text-muted">{slice.name}</span>
              </div>
              <span className="font-mono font-medium">
                {formatCurrency(slice.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

interface WeeklyHistoryProps {
  history: { week: string; spent: number; budget: number }[]
}

export function WeeklySpendingChart({ history }: WeeklyHistoryProps) {
  return (
    <div className="rounded-2xl border border-border bg-surface-raised p-5">
      <h3 className="mb-1 text-sm font-semibold">Weekly Spending Trend</h3>
      <p className="mb-4 text-xs text-text-muted">Last 4 weeks vs. your budget</p>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={history} barGap={4}>
          <XAxis
            dataKey="week"
            tick={{ fill: '#8b9cb3', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#8b9cb3', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v}`}
          />
          <Tooltip
            formatter={(value, name) => [
              formatCurrency(Number(value)),
              name === 'spent' ? 'Spent' : 'Budget',
            ]}
            contentStyle={{
              background: '#1a2332',
              border: '1px solid #2d3f56',
              borderRadius: '8px',
              color: '#e8edf4',
            }}
          />
          <Bar dataKey="budget" fill="#243044" radius={[4, 4, 0, 0]} name="budget" />
          <Bar dataKey="spent" fill="#34d399" radius={[4, 4, 0, 0]} name="spent" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
