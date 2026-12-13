import { useState } from 'react'
import { ArrowRight, Calculator, Landmark, Layers } from 'lucide-react'
import { GlassCard } from '../components/common/UI'
import { BankAnalogyDemo } from '../components/learn/BankAnalogyDemo'
import { LEARN_CONCEPTS } from '../data/curriculum'
import { useSimulation } from '../hooks/useSimulation'

export function LearnPage() {
  const { appMode, navigate } = useSimulation()
  const [maxInput, setMaxInput] = useState(7)
  const [allocInput, setAllocInput] = useState(2)
  const [totalInput, setTotalInput] = useState(10)
  const [sumAllocInput, setSumAllocInput] = useState(7)

  const clampedAlloc = Math.min(allocInput, maxInput)
  const computedNeed = Math.max(0, maxInput - clampedAlloc)
  const computedAvailable = totalInput - sumAllocInput

  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-8 lg:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Learn the Banker&apos;s Algorithm
          </h1>
          <p className="max-w-[65ch] text-sm leading-relaxed text-slate-700 sm:text-base">
            {appMode === 'beginner'
              ? 'No operating systems background required. Think of the computer like a careful banker lending scarce resources to customers.'
              : 'Formal foundations, matrix invariants, and deadlock-avoidance guarantees with interactive formula exploration.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('simulator')}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-slate-900/15 hover:bg-sky-800"
        >
          <span>Try in Simulator</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Bank Analogy Mapping (flat cards) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sky-700">
          <Landmark className="h-5 w-5" />
          <h2 className="font-display text-xl font-bold text-slate-900">The Core Bank Analogy</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { bank: 'The Bank', os: 'Operating System', desc: 'Tracks total inventory and approves requests safely.' },
            { bank: 'Customers', os: 'Processes (P0, P1...)', desc: 'Programs borrowing resources until they complete.' },
            { bank: 'Vault Money', os: 'Resources (A, B, C...)', desc: 'Finite hardware/software units like CPU, RAM, or I/O.' },
            { bank: 'Loan Credit Limit', os: 'Maximum Matrix (Max)', desc: 'The peak amount each process promises it will ever need.' },
          ].map((item) => (
            <GlassCard key={item.bank} className="p-4">
              <div className="text-xs font-bold tracking-wider text-sky-700 uppercase">
                {item.bank}
              </div>
              <div className="mt-1 font-display text-base font-bold text-slate-900">{item.os}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Interactive Bank Analogy Simulator */}
      <BankAnalogyDemo />

      {/* Interactive Formula Explorers (flat inner layout) */}
      <section className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="space-y-4 p-6">
          <div className="flex items-center gap-2 text-sky-700">
            <Calculator className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Formula 1: Computing Remaining Need
            </h2>
          </div>
          <div className="rounded-lg bg-slate-100 px-3 py-2.5 font-mono text-sm font-semibold text-sky-900">
            Need[i][j] = Max[i][j] - Allocation[i][j]
          </div>
          <p className="text-sm text-slate-700">
            Adjust a process&apos;s maximum limit and current allocation to see its remaining need:
          </p>
          <div className="grid grid-cols-3 gap-3 border-t border-slate-200 pt-4 text-center">
            <label className="text-xs font-medium text-slate-700">
              <span className="block pb-1.5">Max[i][j]</span>
              <input
                type="number"
                min={0}
                max={20}
                value={maxInput}
                onChange={(e) => setMaxInput(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-center font-mono text-base font-bold tabular-nums text-slate-900"
              />
            </label>
            <label className="text-xs font-medium text-slate-700">
              <span className="block pb-1.5">Allocation[i][j]</span>
              <input
                type="number"
                min={0}
                max={maxInput}
                value={clampedAlloc}
                onChange={(e) =>
                  setAllocInput(Math.max(0, Math.min(maxInput, Number(e.target.value) || 0)))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-center font-mono text-base font-bold tabular-nums text-slate-900"
              />
            </label>
            <div className="flex flex-col justify-center rounded-lg bg-sky-50 p-2">
              <span className="text-xs font-semibold text-sky-900">Need[i][j]</span>
              <span className="mt-1 font-mono text-2xl font-bold tabular-nums text-sky-700">
                {computedNeed}
              </span>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="space-y-4 p-6">
          <div className="flex items-center gap-2 text-blue-700">
            <Calculator className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Formula 2: Computing Available Pool
            </h2>
          </div>
          <div className="rounded-lg bg-slate-100 px-3 py-2.5 font-mono text-sm font-semibold text-blue-900">
            Available[j] = Total[j] - Σ Allocation[i][j]
          </div>
          <p className="text-sm text-slate-700">
            Subtract everything currently handed out from the total resource supply:
          </p>
          <div className="grid grid-cols-3 gap-3 border-t border-slate-200 pt-4 text-center">
            <label className="text-xs font-medium text-slate-700">
              <span className="block pb-1.5">Total[j]</span>
              <input
                type="number"
                min={0}
                max={50}
                value={totalInput}
                onChange={(e) => setTotalInput(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-center font-mono text-base font-bold tabular-nums text-slate-900"
              />
            </label>
            <label className="text-xs font-medium text-slate-700">
              <span className="block pb-1.5">Σ Allocation[i][j]</span>
              <input
                type="number"
                min={0}
                max={totalInput}
                value={Math.min(sumAllocInput, totalInput)}
                onChange={(e) =>
                  setSumAllocInput(Math.max(0, Math.min(totalInput, Number(e.target.value) || 0)))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-center font-mono text-base font-bold tabular-nums text-slate-900"
              />
            </label>
            <div className="flex flex-col justify-center rounded-lg bg-blue-50 p-2">
              <span className="text-xs font-semibold text-blue-900">Available[j]</span>
              <span className="mt-1 font-mono text-2xl font-bold tabular-nums text-blue-700">
                {Math.max(0, computedAvailable)}
              </span>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* 12 Core Concepts Grid */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-sky-700" />
          <h2 className="font-display text-2xl font-bold text-slate-900">
            12 Core Concepts Explained
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LEARN_CONCEPTS.map((concept) => (
            <GlassCard key={concept.number} hover className="flex flex-col justify-between p-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-sky-700">
                    #{String(concept.number).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    {concept.analogyTag}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-slate-900">{concept.title}</h3>
                <p className="text-sm leading-relaxed text-slate-700">
                  {appMode === 'beginner' ? concept.beginnerSummary : concept.advancedSummary}
                </p>
              </div>

              {concept.formula && (
                <div className="mt-4 border-t border-slate-200 pt-3 font-mono text-xs font-semibold text-sky-800">
                  {concept.formula}
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      </section>
    </div>
  )
}
