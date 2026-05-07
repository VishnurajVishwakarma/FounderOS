'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function submitOnboarding(data: any) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const startMonth = (data.startup?.founded_month || new Date().toISOString().slice(0, 7)) + '-01'

  // 1. Insert Startup
  const { data: startup, error: startupError } = await supabase
    .from('startups')
    .insert({
      user_id: user.id,
      name: data.startup?.name || 'My Startup',
      industry: data.startup?.industry || null,
      stage: data.startup?.stage || null,
      founded_month: startMonth,
      currency: data.startup?.currency || 'INR',
    })
    .select('id')
    .single()

  if (startupError || !startup) {
    console.error('Failed to create startup:', startupError)
    throw new Error('Failed to create startup')
  }

  const startupId = startup.id

  // 2. Insert initial cash (treated as an initial balance in the simulations, or we can just run the initial simulation)
  // For Phase 1, we will just pass this starting balance to the simulation engine later,
  // or store it as an initial 'cash_balance' in simulations for the founding month.
  
  // 3. Insert Revenue Streams
  if (data.revenue.length > 0) {
    const revenueToInsert = data.revenue.map((r: any) => ({
      startup_id: startupId,
      name: r.name,
      type: r.type,
      amount: r.amount,
      unit_count: r.unit_count,
      growth_rate_pct: r.growth_rate_pct,
      churn_rate_pct: r.churn_rate_pct,
      start_month: startMonth,
    }))
    await supabase.from('revenue_streams').insert(revenueToInsert)
  }

  // 4. Insert Expenses
  if (data.expenses.length > 0) {
    const expensesToInsert = data.expenses.map((e: any) => ({
      startup_id: startupId,
      name: e.name,
      category: e.category,
      type: 'recurring',
      amount: e.amount,
      growth_rate_pct: 0,
      start_month: startMonth,
    }))
    await supabase.from('expenses').insert(expensesToInsert)
  }

  // 5. Insert Team
  if (data.team.length > 0) {
    const teamToInsert = data.team.map((t: any) => ({
      startup_id: startupId,
      role: t.role,
      monthly_salary: t.monthly_salary,
      overhead_pct: 15,
      start_month: startMonth,
    }))
    await supabase.from('team_members').insert(teamToInsert)
  }

  // Also we should run the first simulation here to populate the DB for the dashboard
  // We'll call the API route internally, or just let the dashboard page handle it if it's missing.

  // We'll call the API route internally, or just let the dashboard page handle it if it's missing.

  return { success: true }
}
