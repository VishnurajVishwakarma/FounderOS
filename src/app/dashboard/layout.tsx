import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, TrendingUp, Users, Target, Bell, Settings, LogOut } from 'lucide-react'
import { SidebarNav } from './SidebarNav'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch startup
  const { data: startup } = await supabase
    .from('startups')
    .select('name')
    .eq('user_id', user.id)
    .single()

  if (!startup) {
    // If no startup, redirect to onboarding
    redirect('/onboarding')
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
            FounderOS
          </span>
        </div>
        
        <div className="p-4">
          <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            {startup.name}
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <SidebarNav />
        </nav>

        <div className="p-4 border-t border-white/10 space-y-1">
          <NavItem href="/dashboard?tab=Alerts" icon={<Bell size={18} />} label="Alerts" />
          <NavItem href="/dashboard?tab=Settings" icon={<Settings size={18} />} label="Settings" />
          <form action="/auth/signout" method="post">
            <button className="w-full flex items-center gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors text-sm font-medium">
              <LogOut size={18} />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 shrink-0 bg-black/20 backdrop-blur-md">
          <h2 className="text-lg font-semibold">Overview</h2>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-black"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center font-bold text-sm">
              {user.email?.[0].toUpperCase()}
            </div>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}

function NavItem({ href, icon, label, active = false }: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <Link href={href}>
      <span className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${
        active 
          ? 'bg-purple-600/10 text-purple-400' 
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      }`}>
        {icon}
        {label}
      </span>
    </Link>
  )
}
