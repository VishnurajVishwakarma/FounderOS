import { create } from 'zustand'

export type Industry = 'SaaS' | 'marketplace' | 'D2C' | 'other'
export type Stage = 'pre-seed' | 'seed' | 'series-a'
export type RevenueType = 'subscription' | 'one-time' | 'usage-based'
export type ExpenseCategory = 'payroll' | 'infra' | 'marketing' | 'ops' | 'other'

export interface OnboardingState {
  step: number
  startup: {
    name: string
    industry: Industry | ''
    stage: Stage | ''
    founded_month: string
    currency: string
  }
  cash: {
    starting_balance: number
  }
  revenue: Array<{
    name: string
    type: RevenueType
    amount: number
    unit_count: number
    growth_rate_pct: number
    churn_rate_pct: number
  }>
  expenses: Array<{
    name: string
    category: ExpenseCategory
    amount: number
  }>
  team: Array<{
    role: string
    monthly_salary: number
  }>
  setStep: (step: number) => void
  updateStartup: (data: Partial<OnboardingState['startup']>) => void
  updateCash: (data: Partial<OnboardingState['cash']>) => void
  addRevenue: (revenue: OnboardingState['revenue'][0]) => void
  addExpense: (expense: OnboardingState['expenses'][0]) => void
  addTeamMember: (member: OnboardingState['team'][0]) => void
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  step: 1,
  startup: {
    name: '',
    industry: '',
    stage: '',
    founded_month: new Date().toISOString().slice(0, 7), // YYYY-MM
    currency: 'INR',
  },
  cash: {
    starting_balance: 0,
  },
  revenue: [],
  expenses: [],
  team: [],
  setStep: (step) => set({ step }),
  updateStartup: (data) => set((state) => ({ startup: { ...state.startup, ...data } })),
  updateCash: (data) => set((state) => ({ cash: { ...state.cash, ...data } })),
  addRevenue: (revenue) => set((state) => ({ revenue: [...state.revenue, revenue] })),
  addExpense: (expense) => set((state) => ({ expenses: [...state.expenses, expense] })),
  addTeamMember: (member) => set((state) => ({ team: [...state.team, member] })),
}))
