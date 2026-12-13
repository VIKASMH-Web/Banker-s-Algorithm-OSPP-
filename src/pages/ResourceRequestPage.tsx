import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  MinusCircle,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { evaluateResourceRequest } from '../algorithm'
import { GlassCard, VectorChips } from '../components/common/UI'
import { RESOURCE_COLORS } from '../data/theme'
import { useSimulation } from '../hooks/useSimulation'
import type { ResourceRequestResult } from '../types/simulation'

export function ResourceRequestPage() {
  const { input, validation, appMode, commitSystemInput, resetToClassic } = useSimulation()

  const n = input.processNames.length
  const m = input.resourceNames.length

  const [processIdx, setProcessIdx] = useState<number>(0)
  const [requestVec, setRequestVec] = useState<number[]>(() =>
    Array.from({ length: m }, () => 0)
  )
  const [lastResult, setLastResult] = useState<ResourceRequestResult | null>(null)

  const effectiveProcessIdx = n > 0 && processIdx < n ? processIdx : 0
  const normalizedRequestVec = Array.from({ length: m }, (_, j) => requestVec[j] ?? 0)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validation.valid || n === 0) return
    const result = evaluateResourceRequest(input, effectiveProcessIdx, normalizedRequestVec)
    setLastResult(result)
    if (result.granted) {
      commitSystemInput(result.afterInput)
    }
  }

  const updateReq = (col: number, value: number) => {
    const safe = Number.isNaN(value) ? 0 : Math.max(0, Math.trunc(value))
    setRequestVec((prev) =>
      Array.from({ length: m }, (_, j) => (j === col ? safe : (prev[j] ?? 0)))
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Resource Request Simulator
          </h1>
          <p className="max-w-[65ch] text-sm text-slate-700">
            {appMode === 'beginner'
              ? 'Ask the bank for extra resources on behalf of a process. Watch all 6 safety checks before the system decides to grant or roll back.'
              : 'Simulate Banker’s Resource-Request algorithm: bounds check, availability check, tentative allocation on deep copy, and safety verification.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetToClassic()
            setLastResult(null)
            setProcessIdx(1)
            setRequestVec([1, 0, 2])
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-sky-400"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Classic + Sample (P1: [1,0,2])</span>
        </button>
      </div>

      {!validation.valid || n === 0 ? (
        <GlassCard className="border-amber-300 bg-amber-50 p-6 text-sm text-amber-900">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="h-5 w-5" />
            <span>
              {n === 0
                ? 'Add at least 1 process in the Simulator before submitting resource requests.'
                : 'Resolve matrix validation issues in the Simulator before testing requests.'}
            </span>
          </div>
        </GlassCard>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Request Form */}
          <GlassCard className="p-6 lg:col-span-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Submit a Resource Request
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Current Available Pool:{' '}
                  <span className="font-mono font-bold text-sky-800">
                    [{validation.normalizedAvailable.join(', ')}]
                  </span>
                </p>
              </div>

              <div>
                <label
                  htmlFor="req-process-select"
                  className="mb-1.5 block text-xs font-bold tracking-wider text-slate-700 uppercase"
                >
                  Requesting Process
                </label>
                <select
                  id="req-process-select"
                  value={effectiveProcessIdx}
                  onChange={(e) => setProcessIdx(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  {input.processNames.map((pName, i) => (
                    <option key={pName} value={i}>
                      {pName} (Need: [{(validation.need[i] ?? []).join(', ')}], Alloc: [
                      {(input.allocation[i] ?? []).join(', ')}])
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-2 text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Request Vector per Resource
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {input.resourceNames.map((rName, j) => {
                    const theme = RESOURCE_COLORS[j % RESOURCE_COLORS.length]
                    return (
                      <label
                        key={rName}
                        className={`flex flex-col items-center rounded-xl border px-3 py-2 ${theme.border} ${theme.bg}`}
                      >
                        <span className={`text-xs font-bold ${theme.text}`}>{rName}</span>
                        <input
                          type="number"
                          min={0}
                          aria-label={`Request ${rName}`}
                          value={normalizedRequestVec[j] ?? 0}
                          onChange={(e) => updateReq(j, Number(e.target.value))}
                          className="mt-1 w-14 rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-center font-mono text-sm font-bold tabular-nums text-slate-900 focus:border-sky-600 focus:outline-none"
                        />
                        <span className="mt-1 text-xs text-slate-700">
                          Need: {validation.need[effectiveProcessIdx]?.[j] ?? 0}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-slate-900/15 transition hover:bg-sky-800"
              >
                <Send className="h-4 w-4" />
                <span>Evaluate Request</span>
              </button>

              {n >= 5 && m === 3 && (
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  <div className="text-xs font-bold tracking-wider text-slate-600 uppercase">
                    Quick Test Vectors (for 5×3 Classic)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setProcessIdx(1)
                        setRequestVec([1, 0, 2])
                      }}
                      className="rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-1.5 text-left font-semibold text-emerald-900 hover:bg-emerald-100"
                    >
                      Safe Grant: P1 [1,0,2]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProcessIdx(1)
                        setRequestVec([2, 0, 0])
                      }}
                      className="rounded-lg border border-rose-300 bg-rose-50 px-2 py-1.5 text-left font-semibold text-rose-900 hover:bg-rose-100"
                    >
                      Exceed Need: P1 [2,0,0]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProcessIdx(0)
                        setRequestVec([4, 0, 0])
                      }}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-2 py-1.5 text-left font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      Exceed Avail: P0 [4,0,0]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProcessIdx(4)
                        setRequestVec([3, 3, 0])
                      }}
                      className="rounded-lg border border-rose-300 bg-rose-50 px-2 py-1.5 text-left font-semibold text-rose-900 hover:bg-rose-100"
                    >
                      Unsafe Rollback: P4 [3,3,0]
                    </button>
                  </div>
                </div>
              )}
            </form>
          </GlassCard>

          {/* 6-Stage Pipeline */}
          <GlassCard className="p-6 lg:col-span-7">
            <h2 className="mb-4 font-display text-lg font-bold text-slate-900">
              6-Stage Request Verification Pipeline
            </h2>

            {!lastResult ? (
              <p className="border-t border-slate-200 pt-4 text-sm text-slate-700">
                Select a process and enter a request vector, then click{' '}
                <strong>Evaluate Request</strong> to inspect each verification stage.
              </p>
            ) : (
              <div className="space-y-4">
                <div
                  className={`rounded-lg p-4 ${
                    lastResult.granted
                      ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-300'
                      : 'bg-rose-50 text-rose-950 ring-1 ring-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-display text-base font-bold">
                    {lastResult.granted ? (
                      <ShieldCheck className="h-5 w-5 text-emerald-700" />
                    ) : (
                      <ShieldAlert className="h-5 w-5 text-rose-700" />
                    )}
                    <span>
                      {lastResult.granted
                        ? 'REQUEST GRANTED & COMMITTED'
                        : 'REQUEST REJECTED — ORIGINAL STATE PRESERVED'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed sm:text-sm">
                    {appMode === 'beginner'
                      ? lastResult.summaryBeginner
                      : lastResult.summaryAdvanced}
                  </p>
                </div>

                <div className="divide-y divide-slate-200 border-t border-slate-200">
                  {lastResult.stages.map((st) => (
                    <div
                      key={st.stageNumber}
                      className={`flex items-start gap-3 py-3 text-xs ${
                        st.status === 'passed'
                          ? 'text-slate-800'
                          : st.status === 'failed'
                            ? 'text-rose-900'
                            : 'text-slate-500'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {st.status === 'passed' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        ) : st.status === 'failed' ? (
                          <XCircle className="h-4 w-4 text-rose-700" />
                        ) : (
                          <MinusCircle className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <div className="font-display font-bold text-slate-900">
                          Stage {st.stageNumber}: {st.title}
                        </div>
                        <p className="mt-0.5 leading-relaxed">
                          {appMode === 'beginner' ? st.beginnerDetail : st.advancedDetail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* Before / Tentative / After Comparison Tables */}
      {lastResult && lastResult.validInput && (
        <section className="space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Before vs. After System State Comparison
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <GlassCard className="p-5">
              <div className="mb-3 text-xs font-bold tracking-wider text-slate-600 uppercase">
                Before Request ({lastResult.processName})
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">Available:</span>
                  <VectorChips
                    values={lastResult.beforeInput.available}
                    resourceNames={lastResult.beforeInput.resourceNames}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">
                    Allocation[{lastResult.processName}]:
                  </span>
                  <VectorChips
                    values={lastResult.beforeInput.allocation[lastResult.processIndex] ?? []}
                    resourceNames={lastResult.beforeInput.resourceNames}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">Need[{lastResult.processName}]:</span>
                  <VectorChips
                    values={lastResult.beforeNeed[lastResult.processIndex] ?? []}
                    resourceNames={lastResult.beforeInput.resourceNames}
                  />
                </div>
              </div>
            </GlassCard>

            <GlassCard
              className={`p-5 ${
                lastResult.granted
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-amber-300 bg-amber-50/60'
              }`}
            >
              <div className="mb-3 text-xs font-bold tracking-wider uppercase">
                {lastResult.granted ? (
                  <span className="text-emerald-800">After Grant (Committed)</span>
                ) : lastResult.tentativeInput ? (
                  <span className="text-amber-800">
                    Final System (Rolled Back to Before!)
                  </span>
                ) : (
                  <span className="text-rose-800">Final System (Unchanged)</span>
                )}
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-700">Available:</span>
                  <VectorChips
                    values={lastResult.afterInput.available}
                    resourceNames={lastResult.afterInput.resourceNames}
                    highlightDiffFrom={lastResult.beforeInput.available}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-700">
                    Allocation[{lastResult.processName}]:
                  </span>
                  <VectorChips
                    values={lastResult.afterInput.allocation[lastResult.processIndex] ?? []}
                    resourceNames={lastResult.afterInput.resourceNames}
                    highlightDiffFrom={
                      lastResult.beforeInput.allocation[lastResult.processIndex] ?? []
                    }
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-700">Need[{lastResult.processName}]:</span>
                  <VectorChips
                    values={
                      lastResult.granted && lastResult.tentativeNeed
                        ? lastResult.tentativeNeed[lastResult.processIndex] ?? []
                        : lastResult.beforeNeed[lastResult.processIndex] ?? []
                    }
                    resourceNames={lastResult.afterInput.resourceNames}
                    highlightDiffFrom={lastResult.beforeNeed[lastResult.processIndex] ?? []}
                  />
                </div>
              </div>
            </GlassCard>
          </div>
        </section>
      )}
    </div>
  )
}
