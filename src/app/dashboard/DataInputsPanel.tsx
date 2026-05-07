'use client'

import { Plus, Edit2, Trash2 } from 'lucide-react'

export default function DataInputsPanel({ startupData }: any) {
  // Placeholder for data inputs management
  // In a real implementation, this would be connected to server actions 
  // to add/edit/delete revenue, expenses, and team members.

  return (
    <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-xl mt-6">
      <h3 className="text-lg font-semibold mb-6">Financial Inputs</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Revenue Streams */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-medium text-gray-300">Revenue Streams</h4>
            <button className="text-purple-400 hover:text-purple-300">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {startupData?.revenue_streams?.map((r: any) => (
              <div key={r.id} className="bg-black/40 p-3 rounded-lg border border-white/5 flex justify-between items-center group">
                <div>
                  <p className="text-sm font-medium">{r.name}</p>
                  <p className="text-xs text-gray-500">₹{r.amount} · {r.unit_count} units</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="text-gray-400 hover:text-white"><Edit2 className="w-3 h-3" /></button>
                  <button className="text-red-400 hover:text-red-300"><Trash2 className="w-3 h-3" /></button>
                </div>
              </div>
            )) || <p className="text-xs text-gray-500">No revenue streams</p>}
          </div>
        </div>

        {/* Expenses */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-medium text-gray-300">Expenses</h4>
            <button className="text-red-400 hover:text-red-300">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {startupData?.expenses?.map((e: any) => (
              <div key={e.id} className="bg-black/40 p-3 rounded-lg border border-white/5 flex justify-between items-center group">
                <div>
                  <p className="text-sm font-medium">{e.name}</p>
                  <p className="text-xs text-gray-500">₹{e.amount}/mo</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="text-gray-400 hover:text-white"><Edit2 className="w-3 h-3" /></button>
                  <button className="text-red-400 hover:text-red-300"><Trash2 className="w-3 h-3" /></button>
                </div>
              </div>
            )) || <p className="text-xs text-gray-500">No expenses</p>}
          </div>
        </div>

        {/* Team */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-medium text-gray-300">Team</h4>
            <button className="text-orange-400 hover:text-orange-300">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {startupData?.team_members?.map((t: any) => (
              <div key={t.id} className="bg-black/40 p-3 rounded-lg border border-white/5 flex justify-between items-center group">
                <div>
                  <p className="text-sm font-medium">{t.role}</p>
                  <p className="text-xs text-gray-500">₹{t.monthly_salary}/mo</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="text-gray-400 hover:text-white"><Edit2 className="w-3 h-3" /></button>
                  <button className="text-red-400 hover:text-red-300"><Trash2 className="w-3 h-3" /></button>
                </div>
              </div>
            )) || <p className="text-xs text-gray-500">No team members</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
