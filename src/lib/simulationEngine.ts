import { addMonths, format } from 'date-fns'

export interface StartupData {
  id: string
  founded_month: string
  starting_cash: number
  revenue_streams: any[]
  expenses: any[]
  team_members: any[]
}

export type Scenario = 'base' | 'bull' | 'bear'

export function generateProjections(data: StartupData, scenario: Scenario = 'base') {
  const months = 18
  const projections = []
  
  // Scenario Multipliers
  let revMultiplier = 1.0
  let expMultiplier = 1.0
  
  if (scenario === 'bull') {
    revMultiplier = 1.2
    expMultiplier = 0.9
  } else if (scenario === 'bear') {
    revMultiplier = 0.8
    expMultiplier = 1.15
  }

  let currentCash = data.starting_cash
  const startMonthDate = new Date(data.founded_month)

  // Track historical burn for 6-month average
  const burnHistory: number[] = []

  for (let i = 0; i < months; i++) {
    const currentMonthDate = addMonths(startMonthDate, i)
    const monthStr = format(currentMonthDate, 'yyyy-MM-dd')

    // 1. Calculate MRR
    let mrr = 0
    let totalCustomers = 0
    let newCustomers = 0
    let churnedCustomers = 0

    data.revenue_streams.forEach(rev => {
      // Apply growth
      const currentUnitCount = rev.unit_count * Math.pow(1 + (rev.growth_rate_pct / 100) * revMultiplier, i)
      const thisMonthNewCustomers = i === 0 ? rev.unit_count : currentUnitCount * (rev.growth_rate_pct / 100) * revMultiplier
      const thisMonthChurned = currentUnitCount * (rev.churn_rate_pct / 100)

      const activeUnits = Math.max(0, currentUnitCount - thisMonthChurned)
      
      if (rev.type === 'subscription') {
        mrr += activeUnits * rev.amount
        totalCustomers += activeUnits
        newCustomers += thisMonthNewCustomers
        churnedCustomers += thisMonthChurned
      }
    })

    // 2. Calculate Burn (Expenses + Payroll)
    let totalExpenses = 0
    let marketingSpend = 0

    data.expenses.forEach(exp => {
      const currentAmount = exp.amount * expMultiplier
      totalExpenses += currentAmount
      if (exp.category === 'marketing') {
        marketingSpend += currentAmount
      }
    })

    data.team_members.forEach(tm => {
      const payroll = tm.monthly_salary * (1 + tm.overhead_pct / 100) * expMultiplier
      totalExpenses += payroll
    })

    const burnRate = totalExpenses
    const netBurn = Math.max(0, burnRate - mrr)

    // Update Cash
    currentCash = currentCash - netBurn + (mrr > burnRate ? mrr - burnRate : 0)

    // 3. SaaS Metrics
    const arpu = totalCustomers > 0 ? mrr / totalCustomers : 0
    const churnRatePct = totalCustomers > 0 ? (churnedCustomers / totalCustomers) * 100 : 0
    
    // LTV = ARPU / churn (if churn is 0, assume high LTV cap or 0)
    const ltv = churnRatePct > 0 ? arpu / (churnRatePct / 100) : (arpu * 24) // Cap at 24 months if no churn

    const cac = newCustomers > 0 ? marketingSpend / newCustomers : 0
    const ltvCacRatio = cac > 0 ? ltv / cac : 0
    
    const grossMarginPct = mrr > 0 ? ((mrr - (totalExpenses * 0.2)) / mrr) * 100 : 0 // rough estimate COGS as 20% of expenses

    // Calculate Runway using 6-month average
    burnHistory.push(netBurn)
    if (burnHistory.length > 6) burnHistory.shift()
    const avgBurn = burnHistory.reduce((a, b) => a + b, 0) / burnHistory.length
    
    const runwayMonths = avgBurn > 0 ? currentCash / avgBurn : 999

    projections.push({
      startup_id: data.id,
      scenario: scenario,
      month: monthStr,
      cash_balance: Math.round(currentCash),
      mrr: Math.round(mrr),
      burn_rate: Math.round(burnRate),
      runway_months: Math.round(runwayMonths * 10) / 10,
      churn_rate_pct: Math.round(churnRatePct * 100) / 100,
      cac: Math.round(cac),
      ltv: Math.round(ltv),
      ltv_cac_ratio: Math.round(ltvCacRatio * 100) / 100,
      gross_margin_pct: Math.round(grossMarginPct * 100) / 100,
    })
  }

  return projections
}
