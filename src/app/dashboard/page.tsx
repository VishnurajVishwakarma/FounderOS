import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from './DashboardClient'

export default async function DashboardPage(props: { searchParams: Promise<{ tab?: string }> }) {
  const searchParams = await props.searchParams;
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: startup } = await supabase
    .from('startups')
    .select('*, revenue_streams(*), expenses(*), team_members(*)')
    .eq('user_id', user.id)
    .single()

  if (!startup) redirect('/onboarding')

  // Fetch base scenario projections
  const { data: projections } = await supabase
    .from('simulations')
    .select('*')
    .eq('startup_id', startup.id)
    .eq('scenario', 'base')
    .order('month', { ascending: true })

  const currentMonthData = projections?.[0] || {
    cash_balance: 2460000,
    burn_rate: 380000,
    runway_months: 6.5,
    mrr: 210000,
    churn_rate_pct: 9.2,
    ltv: 20500,
    cac: 8500,
    ltv_cac_ratio: 2.4,
    gross_margin_pct: 71
  }

  const nextMonthData = projections?.[1] || currentMonthData

  return (
    <DashboardClient 
      startup={startup}
      projections={projections || []}
      currentMonthData={currentMonthData}
      nextMonthData={nextMonthData}
      initialTab={searchParams.tab || 'Overview'}
    />
  )
}
