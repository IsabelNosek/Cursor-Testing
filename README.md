# SpendLeft — Weekly Budget & Savings Tracker

A visual budget tracker that answers the most important question: **how much can you actually spend this week?**

Built for young professionals paying off debt while building savings.

## Features

- **Weekly spending allowance** — Calculated from your take-home pay minus fixed bills, debt payments, and savings contributions
- **Real-time tracking** — Log expenses and watch your weekly budget update instantly
- **Visual dashboards** — Pie chart income breakdown, weekly spending trends, progress rings
- **Debt payoff tracker** — Track balances, interest rates, extra payments, and projected payoff dates
- **Savings goals** — Emergency fund, vacation, or any goal with progress bars
- **Local storage** — Your data stays in your browser, no account needed

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## How the Weekly Budget Works

```
Weekly Budget = (Monthly Income − Fixed Bills − Debt Payments − Savings) ÷ 4.33
```

The app also shows:
- **Daily allowance** — Remaining budget divided by days left in the week
- **Percent used** — Visual ring showing how much of your weekly budget you've spent
- **Spending history** — Compare last 4 weeks against your budget

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- Recharts
- Lucide icons

## License

MIT
