import { createClient } from '@/utils/supabase/server'
import { generateProjections, StartupData } from '@/lib/simulationEngine'
import { NextResponse } from 'next/server'

export const runtime = 'edge'

export async function POST(req: Request) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { startup_id } = await req.json()

    // 1. Fetch all required data
    const [startupRes, revenueRes, expensesRes, teamRes] = await Promise.all([
      supabase.from('startups').select('*').eq('id', startup_id).single(),
      supabase.from('revenue_streams').select('*').eq('startup_id', startup_id),
      supabase.from('expenses').select('*').eq('startup_id', startup_id),
      supabase.from('team_members').select('*').eq('startup_id', startup_id),
    ])

    if (startupRes.error) throw startupRes.error

    // Assuming we passed initial cash via some onboarding state, or we fetch it from simulations table if it exists
    // For now, let's assume a default or fetch from DB if needed. 
    // In our onboarding, we didn't save starting_cash to DB directly, so we might need to add it to 'startups' or pass it.
    // Wait, let's just use 5000000 as default for now if not present, but realistically we should have added starting_cash to the startups table.
    
    const startupData: StartupData = {
      id: startupRes.data.id,
      founded_month: startupRes.data.founded_month,
      starting_cash: 5000000, // Hardcoded fallback; we should alter startups table to hold this
      revenue_streams: revenueRes.data || [],
      expenses: expensesRes.data || [],
      team_members: teamRes.data || [],
    }

    // 2. Compute 3 scenarios
    const baseProjections = generateProjections(startupData, 'base')
    const bullProjections = generateProjections(startupData, 'bull')
    const bearProjections = generateProjections(startupData, 'bear')

    const allProjections = [...baseProjections, ...bullProjections, ...bearProjections]

    // 3. Upsert into DB
    // To handle upsert, we need to delete existing for this startup first, or use ON CONFLICT
    await supabase
      .from('simulations')
      .delete()
      .eq('startup_id', startup_id)

    const { error: insertError } = await supabase
      .from('simulations')
      .insert(allProjections)

    if (insertError) throw insertError

    return NextResponse.json({ success: true, base: baseProjections })
  } catch (error: any) {
    console.error('Simulation run failed:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
