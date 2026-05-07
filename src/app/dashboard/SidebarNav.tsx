'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { LayoutDashboard, TrendingUp, Users, Target } from 'lucide-react'

export function SidebarNav() {
  const searchParams = useSearchParams()
  const currentTab = searchParams.get('tab') || 'Overview'

  return (
    <>
      <NavItem href="/dashboard?tab=Overview" icon={<LayoutDashboard size={18} />} label="Overview" active={currentTab === 'Overview'} />
      <NavItem href="/dashboard?tab=SaaS metrics" icon={<TrendingUp size={18} />} label="SaaS metrics" active={currentTab === 'SaaS metrics'} />
      <NavItem href="/dashboard?tab=Fundraising score" icon={<Target size={18} />} label="Fundraising score" active={currentTab === 'Fundraising score'} />
      <NavItem href="/dashboard?tab=Team simulator" icon={<Users size={18} />} label="Team simulator" active={currentTab === 'Team simulator'} />
    </>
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
