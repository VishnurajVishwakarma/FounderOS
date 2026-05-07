'use client'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts'

interface ProjectionData {
  month: string
  cash_balance: number
  burn_rate: number
  mrr: number
}

interface RunwayChartProps {
  data: ProjectionData[]
  currency: string
}

export default function RunwayChart({ data, currency }: RunwayChartProps) {
  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `₹${(value / 1000000).toFixed(1)}M`
    }
    if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}K`
    }
    return `₹${value}`
  }

  const formatMonth = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0a0a0a] border border-white/10 p-4 rounded-xl shadow-2xl backdrop-blur-xl">
          <p className="font-medium text-white mb-2">{formatMonth(label)}</p>
          {payload.map((p: any, idx: number) => (
            <div key={idx} className="flex items-center gap-2 text-sm mb-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
              <span className="text-gray-400 capitalize">{p.name.replace('_', ' ')}:</span>
              <span className="font-semibold text-white">
                {new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(p.value)}
              </span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  // Find the zero-cash month
  const zeroCashIndex = data.findIndex(d => d.cash_balance <= 0)
  const zeroCashDate = zeroCashIndex !== -1 ? data[zeroCashIndex].month : null

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#9333ea" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#9333ea" stopOpacity={0}/>
          </linearGradient>
          <linearGradient id="colorBurn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis 
          dataKey="month" 
          tickFormatter={formatMonth}
          stroke="rgba(255,255,255,0.4)"
          fontSize={12}
          tickMargin={10}
        />
        <YAxis 
          tickFormatter={formatCurrency}
          stroke="rgba(255,255,255,0.4)"
          fontSize={12}
          tickMargin={10}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        
        {zeroCashDate && (
          <ReferenceLine 
            x={zeroCashDate} 
            stroke="#ef4444" 
            strokeDasharray="3 3"
            label={{ position: 'top', value: 'Zero Cash', fill: '#ef4444', fontSize: 12 }} 
          />
        )}
        
        <ReferenceLine y={0} stroke="rgba(255,255,255,0.2)" />

        <Area
          type="monotone"
          dataKey="cash_balance"
          name="Cash Balance"
          stroke="#9333ea"
          strokeWidth={3}
          fillOpacity={1}
          fill="url(#colorCash)"
        />
        <Area
          type="monotone"
          dataKey="burn_rate"
          name="Burn Rate"
          stroke="#f97316"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorBurn)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
