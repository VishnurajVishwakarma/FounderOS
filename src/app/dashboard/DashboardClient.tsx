'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'

export default function DashboardClient({ startup, projections, currentMonthData, nextMonthData, initialTab }: any) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeTab = searchParams.get('tab') || initialTab || 'Overview'

  const setActiveTab = (tab: string) => {
    router.push(`/dashboard?tab=${tab}`)
  }

  const formatLakhs = (val: number) => `₹${(val / 100000).toFixed(1)}L`
  
  const tabs = ['Overview', 'SaaS metrics', 'Fundraising score', 'Team simulator', 'Alerts', 'Settings']

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-20">
      {/* Top Metrics Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard
          title="Cash balance"
          value={formatLakhs(currentMonthData.cash_balance)}
          tagText="Healthy"
          tagColor="bg-green-900/40 text-green-500"
        />
        <MetricCard
          title="Monthly burn"
          value={formatLakhs(currentMonthData.burn_rate)}
          tagText="Rising"
          tagColor="bg-amber-900/40 text-amber-500"
        />
        <MetricCard
          title="Runway"
          value={`${currentMonthData.runway_months} mo`}
          tagText="Tight"
          tagColor="bg-amber-900/40 text-amber-500"
        />
        <MetricCard
          title="MRR"
          value={formatLakhs(currentMonthData.mrr)}
          tagText="+14% MoM"
          tagColor="bg-blue-900/40 text-blue-400"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto py-2 hide-scrollbar">
        {tabs.map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors border ${
              activeTab === tab 
                ? 'bg-[#2a2a2a] border-white/10 text-white' 
                : 'bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'Overview' && <OverviewTab projections={projections} />}
        {activeTab === 'SaaS metrics' && <SaaSMetricsTab projections={projections} currentMonthData={currentMonthData} formatLakhs={formatLakhs} />}
        {activeTab === 'Fundraising score' && <FundraisingTab />}
        {activeTab === 'Team simulator' && <TeamSimulatorTab />}
        {activeTab === 'Alerts' && <AlertsTab />}
        {activeTab === 'Settings' && <SettingsTab />}
      </div>
    </div>
  )
}

function MetricCard({ title, value, tagText, tagColor }: any) {
  return (
    <div className="bg-[#2a2a2a] p-5 rounded-2xl shadow-sm border border-white/5 flex flex-col justify-between h-[120px]">
      <div>
        <p className="text-sm text-gray-400 mb-1">{title}</p>
        <h4 className="text-[28px] font-medium text-white leading-tight">{value}</h4>
      </div>
      <div>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${tagColor}`}>
          {tagText}
        </span>
      </div>
    </div>
  )
}

// --- TABS ---

function OverviewTab({ projections }: any) {
  // Format data for charts
  const chartData = projections.map((p: any) => ({
    month: new Date(p.month).toLocaleDateString('en-US', { month: 'short' }),
    cash: p.cash_balance / 100000,
    mrr: p.mrr / 100000
  }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {/* Cash Chart */}
        <div className="bg-[#2a2a2a] rounded-2xl p-6 shadow-xl border border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-white">Cash & runway projection</h3>
            <div className="flex bg-[#1e1e1e] rounded-lg p-1 border border-white/5">
              <button className="px-4 py-1.5 rounded-md text-sm text-white bg-[#2a2a2a] shadow-sm border border-white/10">Base</button>
              <button className="px-4 py-1.5 rounded-md text-sm text-gray-400 hover:text-white transition-colors">Bull</button>
              <button className="px-4 py-1.5 rounded-md text-sm text-gray-400 hover:text-white transition-colors">Bear</button>
            </div>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <Area type="monotone" dataKey="cash" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCash)" activeDot={{ r: 6 }} dot={{ r: 4, fill: '#3b82f6' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="bg-[#2a2a2a] rounded-2xl p-6 shadow-xl border border-white/5">
          <h3 className="text-lg font-medium text-white mb-6">Revenue trend</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <Line type="monotone" dataKey="mrr" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 4, fill: '#3b82f6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* AI Advisor */}
        <div className="bg-[#2a2a2a] rounded-2xl p-6 shadow-xl border border-white/5">
          <h3 className="text-lg font-medium text-white mb-6">AI advisor</h3>
          <div className="space-y-5">
            <AdvisorItem 
              color="bg-red-500" 
              text="Runway at 6.5 months. Cutting ₹40K in SaaS tools extends it to 8.1 months."
              sub="High impact · Burn"
            />
            <div className="h-px bg-white/5" />
            <AdvisorItem 
              color="bg-amber-500" 
              text="Churn at 9.2% — above healthy threshold. Retaining users is 3.2× cheaper than acquiring new ones."
              sub="Medium impact · Retention"
            />
            <div className="h-px bg-white/5" />
            <AdvisorItem 
              color="bg-emerald-500" 
              text="LTV:CAC improved to 2.4 (+0.6 vs last month). On track for the 3.0 benchmark."
              sub="Positive trend · Unit economics"
            />
          </div>
        </div>

        {/* Small Fundraising Score */}
        <div className="bg-[#2a2a2a] rounded-2xl p-6 shadow-xl border border-white/5">
          <h3 className="text-lg font-medium text-white mb-6">Fundraising score</h3>
          <div className="flex items-center gap-6">
            <DialScore score={68} size={80} strokeWidth={8} />
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-white">68</span>
                <span className="text-gray-400">/100</span>
              </div>
              <p className="text-sm text-gray-400 mt-1">Seed-ready at 75+</p>
              <button className="text-sm text-blue-400 hover:text-blue-300 mt-1 transition-colors">See breakdown →</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SaaSMetricsTab({ projections, currentMonthData, formatLakhs }: any) {
  const chartData = projections.map((p: any) => ({
    month: new Date(p.month).toLocaleDateString('en-US', { month: 'short' }),
    mrr: p.mrr / 100000
  }))

  return (
    <div className="space-y-6">
      <div className="bg-[#2a2a2a] rounded-2xl p-6 shadow-xl border border-white/5">
        <h3 className="text-lg font-medium text-white mb-6">SaaS metrics dashboard</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SaasCard title="MRR" value={formatLakhs(currentMonthData.mrr)} tag="+14% MoM" color="blue" />
          <SaasCard title="Churn rate" value={`${currentMonthData.churn_rate_pct}%`} tag="Above target" color="amber" />
          <SaasCard title="ARPU" value="₹1,890" tag="Stable" color="green" />
          <SaasCard title="LTV" value={`₹${(currentMonthData.ltv/1000).toFixed(1)}K`} tag="Growing" color="green" />
          <SaasCard title="CAC" value={`₹${(currentMonthData.cac/1000).toFixed(1)}K`} tag="High" color="amber" />
          <SaasCard title="LTV:CAC" value={`${currentMonthData.ltv_cac_ratio}×`} tag="Below 3× target" color="amber" />
          <SaasCard title="Gross margin" value={`${currentMonthData.gross_margin_pct}%`} tag="Healthy" color="green" />
          <SaasCard title="ARR" value={formatLakhs(currentMonthData.mrr * 12)} tag="Growing" color="blue" />
        </div>
      </div>

      <div className="bg-[#2a2a2a] rounded-2xl p-6 shadow-xl border border-white/5">
        <h3 className="text-lg font-medium text-white mb-6">MRR growth trajectory</h3>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
              <Bar dataKey="mrr" fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function FundraisingTab() {
  return (
    <div className="bg-[#2a2a2a] rounded-2xl p-8 shadow-xl border border-white/5">
      <h3 className="text-lg font-medium text-white mb-8">Fundraising readiness score</h3>
      
      <div className="flex items-center gap-8 mb-10">
        <DialScore score={68} size={120} strokeWidth={12} />
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-[40px] font-bold text-white leading-none">68</span>
            <span className="text-xl text-gray-400">/100</span>
          </div>
          <p className="text-gray-300 mt-2">Good progress — 7 points from seed benchmark</p>
          <p className="text-sm font-medium text-white mt-1">Focus: improve churn to unlock +8 points</p>
        </div>
      </div>

      <div className="space-y-4 mb-10 max-w-3xl">
        <ProgressBar label="Growth (30%)" value={26} max={30} color="bg-emerald-500" />
        <ProgressBar label="Revenue (25%)" value={18} max={25} color="bg-blue-500" />
        <ProgressBar label="Runway (20%)" value={11} max={20} color="bg-amber-500" />
        <ProgressBar label="Unit econ (25%)" value={13} max={25} color="bg-amber-500" />
      </div>

      <div className="pt-6 border-t border-white/5 text-sm text-gray-200">
        <p className="font-bold text-white mb-3">To reach 75+ (seed benchmark):</p>
        <ul className="space-y-2 mb-4">
          <li>· Reduce churn below 7% → <span className="text-white">+5 pts</span></li>
          <li>· Extend runway to 9+ months → <span className="text-white">+4 pts</span></li>
          <li>· Improve LTV:CAC to 3.0× → <span className="text-white">+6 pts</span></li>
        </ul>
        <p>At current trajectory, you hit 75 in ~10 weeks.</p>
      </div>
    </div>
  )
}

function TeamSimulatorTab() {
  const [salary, setSalary] = useState(80)

  return (
    <div className="bg-[#2a2a2a] rounded-2xl p-6 shadow-xl border border-white/5 max-w-3xl">
      <h3 className="text-lg font-medium text-white mb-6">Team cost simulator</h3>
      
      <div className="space-y-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4">
          <label className="text-gray-400 text-sm">Role</label>
          <select className="md:col-span-3 bg-[#1e1e1e] border border-white/10 rounded-lg p-2.5 text-white outline-none">
            <option>Full-stack dev</option>
            <option>Growth Marketer</option>
            <option>Sales Rep</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4">
          <label className="text-gray-400 text-sm">Monthly salary</label>
          <div className="md:col-span-3 flex items-center gap-4">
            <input 
              type="range" min="30" max="200" value={salary} 
              onChange={(e) => setSalary(Number(e.target.value))}
              className="w-full h-1 bg-[#1e1e1e] rounded-lg appearance-none cursor-pointer accent-blue-400"
            />
            <span className="text-white font-medium min-w-[60px]">₹{salary}K</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4">
          <label className="text-gray-400 text-sm">Start month</label>
          <select className="md:col-span-3 bg-[#1e1e1e] border border-white/10 rounded-lg p-2.5 text-white outline-none">
            <option>Month 1</option>
            <option>Month 2</option>
            <option>Month 3</option>
          </select>
        </div>
      </div>

      <div className="bg-[#1e1e1e] p-5 rounded-xl border border-white/5">
        <p className="font-bold text-white mb-3">Full-stack dev · Month 1</p>
        <div className="space-y-1.5 text-[15px] text-gray-300">
          <p>Total monthly cost (with overhead): <span className="text-white font-medium">₹{Math.round(salary * 1.15)}K</span></p>
          <p>New monthly burn: <span className="text-white font-medium">₹{380 + Math.round(salary * 1.15)}K</span></p>
          <p>New runway: <span className="text-white font-bold">5.2 months</span></p>
          <p>MRR needed to break even on this hire: <span className="text-white font-medium">₹276K</span></p>
        </div>
        <p className="mt-5 text-sm text-gray-200">
          ✓ This hire is sustainable. Ensure MRR grows 8%+ monthly to maintain runway above 6 months.
        </p>
      </div>
    </div>
  )
}

function AlertsTab() {
  return (
    <div className="bg-[#2a2a2a] rounded-2xl p-6 shadow-xl border border-white/5">
      <h3 className="text-lg font-medium text-white mb-6">Proactive alerts</h3>
      <div className="space-y-3">
        <AlertItem type="danger" title="Runway alert:" message="At current burn, you have 6.5 months of runway. Fundraise or reduce burn within 4 weeks to stay safe." />
        <AlertItem type="warning" title="Churn spike:" message="Churn rose 2.1% this month vs last. 3 customers at high risk of churning — check your CRM." />
        <AlertItem type="warning" title="CAC rising:" message="Paid acquisition CAC up 18% MoM. Pause Google Ads spend until LTV:CAC exceeds 3×." />
        <AlertItem type="success" title="Milestone reached:" message="MRR crossed ₹2L. At this growth rate, ₹5L MRR is achievable in ~7 months." />
        <AlertItem type="success" title="Gross margin healthy:" message="71% gross margin is above SaaS benchmark (65%). You have pricing power." />
      </div>
    </div>
  )
}

// --- HELPER COMPONENTS ---

function AdvisorItem({ color, text, sub }: any) {
  return (
    <div className="flex gap-4">
      <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${color}`} />
      <div>
        <p className="text-[15px] text-white leading-snug">{text}</p>
        <p className="text-xs text-gray-500 mt-1">{sub}</p>
      </div>
    </div>
  )
}

function DialScore({ score, size, strokeWidth }: any) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90 w-full h-full">
        {/* Background circle */}
        <circle cx={size/2} cy={size/2} r={radius} stroke="#1e1e1e" strokeWidth={strokeWidth} fill="none" />
        {/* Foreground circle */}
        <circle 
          cx={size/2} cy={size/2} r={radius} 
          stroke="#3b82f6" strokeWidth={strokeWidth} fill="none" 
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="butt"
        />
      </svg>
    </div>
  )
}

function SaasCard({ title, value, tag, color }: any) {
  const colors = {
    blue: 'bg-blue-900/40 text-blue-400',
    amber: 'bg-amber-900/40 text-amber-500',
    green: 'bg-green-900/40 text-green-500'
  }
  const c = colors[color as keyof typeof colors]

  return (
    <div className="bg-[#1e1e1e] p-4 rounded-xl border border-white/5">
      <p className="text-gray-400 text-sm mb-1">{title}</p>
      <p className="text-2xl font-medium text-white mb-3">{value}</p>
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${c}`}>
        {tag}
      </span>
    </div>
  )
}

function ProgressBar({ label, value, max, color }: any) {
  const pct = (value / max) * 100
  return (
    <div className="flex items-center gap-4">
      <span className="w-24 text-sm text-gray-300">{label}</span>
      <div className="flex-1 h-2 bg-[#1e1e1e] rounded-full overflow-hidden flex">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-12 text-right text-sm text-white font-medium">{value}/{max}</span>
    </div>
  )
}

function AlertItem({ type, title, message }: any) {
  const styles = {
    danger: { bg: 'bg-[#4a2424]', text: 'text-[#ffb3b3]', icon: '!', iconColor: 'text-[#ffb3b3]' },
    warning: { bg: 'bg-[#4a3b1c]', text: 'text-[#ffd666]', icon: '▲', iconColor: 'text-[#ffd666]' },
    success: { bg: 'bg-[#1e3b1c]', text: 'text-[#8cd98c]', icon: '✓', iconColor: 'text-[#8cd98c]' }
  }
  const s = styles[type as keyof typeof styles]

  return (
    <div className={`${s.bg} p-4 rounded-xl flex items-start gap-4 border border-white/5`}>
      <div className={`mt-0.5 font-bold ${s.iconColor} text-sm`}>{s.icon}</div>
      <div className={`${s.text} text-[15px]`}>
        <span className="font-semibold">{title}</span> {message}
      </div>
    </div>
  )
}

function SettingsTab() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="bg-[#2a2a2a] rounded-2xl p-6 shadow-xl border border-white/5">
        <h3 className="text-lg font-medium text-white mb-6">Profile Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="text-gray-400 text-sm mb-1 block">Full Name</label>
            <input type="text" defaultValue="Admin User" className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg p-2.5 text-white outline-none" />
          </div>
          <div>
            <label className="text-gray-400 text-sm mb-1 block">Email Address</label>
            <input type="email" defaultValue="admin@founderos.com" className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg p-2.5 text-white outline-none" disabled />
          </div>
          <button className="bg-white text-black px-4 py-2 rounded-lg font-medium text-sm hover:bg-gray-200 transition-colors">
            Save Changes
          </button>
        </div>
      </div>

      <div className="bg-[#2a2a2a] rounded-2xl p-6 shadow-xl border border-white/5">
        <h3 className="text-lg font-medium text-white mb-6">Integrations</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-xl border border-white/5">
            <div>
              <p className="text-white font-medium">Stripe</p>
              <p className="text-gray-400 text-sm">Sync MRR and revenue data automatically.</p>
            </div>
            <button className="text-sm font-medium text-emerald-400 bg-emerald-400/10 px-3 py-1.5 rounded-lg">Connected</button>
          </div>
          <div className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-xl border border-white/5">
            <div>
              <p className="text-white font-medium">QuickBooks</p>
              <p className="text-gray-400 text-sm">Sync burn rate and expenses.</p>
            </div>
            <button className="text-sm font-medium text-white bg-white/10 hover:bg-white/20 transition-colors px-3 py-1.5 rounded-lg">Connect</button>
          </div>
        </div>
      </div>
    </div>
  )
}
