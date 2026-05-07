'use client'

import { useOnboardingStore } from '@/store/onboarding'
import { submitOnboarding } from './actions'
import { ArrowRight, ArrowLeft, CheckCircle2, Building, DollarSign, Users, Target, Rocket } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function OnboardingPage() {
  const state = useOnboardingStore()
  const { step, setStep } = state
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleNext = () => setStep(Math.min(step + 1, 5))
  const handleBack = () => setStep(Math.max(step - 1, 1))

  const router = useRouter()
  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const res = await submitOnboarding({
        startup: state.startup,
        cash: state.cash,
        revenue: state.revenue,
        expenses: state.expenses,
        team: state.team
      })
      if (res.success) {
        router.push('/dashboard')
      }
    } catch (err) {
      console.error(err)
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/4 w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[120px]" />
      
      <div className="max-w-3xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold tracking-tight">Set up your workspace</h1>
          <p className="text-gray-400 mt-2">Let's get your financial model calibrated in 5 quick steps.</p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                step >= s ? 'bg-purple-600 text-white' : 'bg-white/10 text-gray-400'
              }`}>
                {step > s ? <CheckCircle2 className="w-6 h-6" /> : s}
              </div>
              {s < 5 && (
                <div className={`w-12 sm:w-24 h-1 mx-2 rounded ${
                  step > s ? 'bg-purple-600' : 'bg-white/10'
                }`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-8 shadow-2xl">
          {step === 1 && <Step1 />}
          {step === 2 && <Step2 />}
          {step === 3 && <Step3 />}
          {step === 4 && <Step4 />}
          {step === 5 && <Step5 />}

          <div className="mt-8 flex justify-between pt-6 border-t border-white/10">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-colors ${
                step === 1 ? 'opacity-0 cursor-default' : 'bg-transparent hover:bg-white/10 text-white'
              }`}
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            
            {step < 5 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-2.5 bg-white text-black hover:bg-gray-200 rounded-xl font-semibold transition-colors"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Generating Dashboard...' : 'Complete Setup'} <Rocket className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Step1() {
  const { startup, updateStartup } = useOnboardingStore()
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 mb-6">
        <Building className="w-6 h-6 text-purple-400" />
        <h2 className="text-xl font-semibold">Startup Details</h2>
      </div>
      
      <div>
        <label className="block text-sm text-gray-300 mb-2">Startup Name</label>
        <input
          type="text"
          value={startup.name}
          onChange={(e) => updateStartup({ name: e.target.value })}
          className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
          placeholder="Acme Corp"
        />
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm text-gray-300 mb-2">Industry</label>
          <select
            value={startup.industry}
            onChange={(e) => updateStartup({ industry: e.target.value as any })}
            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-purple-500/50 appearance-none"
          >
            <option value="" disabled>Select Industry</option>
            <option value="SaaS">SaaS</option>
            <option value="marketplace">Marketplace</option>
            <option value="D2C">D2C</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-300 mb-2">Stage</label>
          <select
            value={startup.stage}
            onChange={(e) => updateStartup({ stage: e.target.value as any })}
            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-purple-500/50 appearance-none"
          >
            <option value="" disabled>Select Stage</option>
            <option value="pre-seed">Pre-Seed</option>
            <option value="seed">Seed</option>
            <option value="series-a">Series A</option>
          </select>
        </div>
      </div>
    </div>
  )
}

function Step2() {
  const { startup, cash, updateStartup, updateCash } = useOnboardingStore()
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 mb-6">
        <DollarSign className="w-6 h-6 text-green-400" />
        <h2 className="text-xl font-semibold">Starting Position</h2>
      </div>
      
      <div>
        <label className="block text-sm text-gray-300 mb-2">Founding Month</label>
        <input
          type="month"
          value={startup.founded_month}
          onChange={(e) => updateStartup({ founded_month: e.target.value })}
          className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-purple-500/50 transition-all"
        />
      </div>

      <div>
        <label className="block text-sm text-gray-300 mb-2">Starting Cash Balance (INR)</label>
        <input
          type="number"
          value={cash.starting_balance || ''}
          onChange={(e) => updateCash({ starting_balance: Number(e.target.value) })}
          className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-purple-500/50 transition-all"
          placeholder="5000000"
        />
        <p className="text-xs text-gray-500 mt-2">How much cash is in the bank at the start of the founding month?</p>
      </div>
    </div>
  )
}

function Step3() {
  const { revenue, addRevenue } = useOnboardingStore()
  
  const handleAdd = () => {
    addRevenue({
      name: 'Pro Plan',
      type: 'subscription',
      amount: 2999,
      unit_count: 0,
      growth_rate_pct: 10,
      churn_rate_pct: 5
    })
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 mb-6">
        <Target className="w-6 h-6 text-blue-400" />
        <h2 className="text-xl font-semibold">Revenue Streams</h2>
      </div>
      
      {revenue.length === 0 ? (
        <div className="text-center py-8 bg-black/20 rounded-xl border border-white/5 border-dashed">
          <p className="text-gray-400 mb-4">No revenue streams added yet.</p>
          <button onClick={handleAdd} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm transition-colors">
            + Add First Revenue Stream
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {revenue.map((r, idx) => (
            <div key={idx} className="bg-black/40 p-4 rounded-xl border border-white/10">
              <h3 className="font-medium text-white">{r.name}</h3>
              <p className="text-sm text-gray-400">{r.type} · ₹{r.amount}/mo · {r.unit_count} users</p>
            </div>
          ))}
          <button onClick={handleAdd} className="w-full border border-white/10 border-dashed hover:bg-white/5 py-3 rounded-xl text-sm transition-colors">
            + Add Another Stream
          </button>
        </div>
      )}
    </div>
  )
}

function Step4() {
  const { expenses, addExpense } = useOnboardingStore()

  const handleAdd = () => {
    addExpense({
      name: 'AWS Cloud',
      category: 'infra',
      amount: 5000
    })
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 mb-6">
        <Target className="w-6 h-6 text-red-400" />
        <h2 className="text-xl font-semibold">Initial Expenses</h2>
      </div>
      
      {expenses.length === 0 ? (
        <div className="text-center py-8 bg-black/20 rounded-xl border border-white/5 border-dashed">
          <p className="text-gray-400 mb-4">Add your recurring non-payroll expenses.</p>
          <button onClick={handleAdd} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm transition-colors">
            + Add Expense
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {expenses.map((e, idx) => (
            <div key={idx} className="bg-black/40 p-4 rounded-xl border border-white/10">
              <h3 className="font-medium text-white">{e.name}</h3>
              <p className="text-sm text-gray-400">{e.category} · ₹{e.amount}/mo</p>
            </div>
          ))}
          <button onClick={handleAdd} className="w-full border border-white/10 border-dashed hover:bg-white/5 py-3 rounded-xl text-sm transition-colors">
            + Add Another Expense
          </button>
        </div>
      )}
    </div>
  )
}

function Step5() {
  const { team, addTeamMember } = useOnboardingStore()

  const handleAdd = () => {
    addTeamMember({
      role: 'Full-stack Engineer',
      monthly_salary: 80000
    })
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-6 h-6 text-orange-400" />
        <h2 className="text-xl font-semibold">Team & Payroll</h2>
      </div>
      
      {team.length === 0 ? (
        <div className="text-center py-8 bg-black/20 rounded-xl border border-white/5 border-dashed">
          <p className="text-gray-400 mb-4">Add yourself and your co-founders/employees.</p>
          <button onClick={handleAdd} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm transition-colors">
            + Add Team Member
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {team.map((t, idx) => (
            <div key={idx} className="bg-black/40 p-4 rounded-xl border border-white/10 flex justify-between items-center">
              <div>
                <h3 className="font-medium text-white">{t.role}</h3>
                <p className="text-sm text-gray-400">₹{t.monthly_salary}/mo</p>
              </div>
            </div>
          ))}
          <button onClick={handleAdd} className="w-full border border-white/10 border-dashed hover:bg-white/5 py-3 rounded-xl text-sm transition-colors">
            + Add Another Member
          </button>
        </div>
      )}
    </div>
  )
}
