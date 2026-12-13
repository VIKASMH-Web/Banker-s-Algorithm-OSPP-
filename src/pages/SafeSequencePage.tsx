import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Play, RotateCcw, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react'
import { verifySafeSequence } from '../algorithm'
import { GlassCard, StatusBadge, VectorChips } from '../components/common/UI'
import { useSimulation } from '../hooks/useSimulation'

export function SafeSequencePage() {
  const {
    input,
    safetyResult,
    appMode,
    currentStepIndex,
    setCurrentStepIndex,
    startPlayback,
    navigate,
  } = useSimulation()

  const steps = safetyResult.steps
  const [customOrder, setCustomOrder] = useState<number[]>([])
  const customCheck =
    customOrder.length === input.processNames.length && input.processNames.length > 0
      ? verifySafeSequence(input, customOrder)
      : null

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Safe Sequence Visualization
          </h1>
          <p className="max-w-[65ch] text-sm text-slate-700">
            Inspect the complete execution timeline, step-by-step Work pool growth, or why blocked
            processes prevent a safe sequence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={safetyResult.isSafe ? 'safe' : 'unsafe'}>
            {safetyResult.isSafe ? 'SAFE' : 'UNSAFE'}
          </StatusBadge>
          <button
            type="button"
            onClick={startPlayback}
            disabled={!safetyResult.valid || steps.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Animate Sequence</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('visualization')}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-sky-400"
          >
            Watch in 3D
          </button>
        </div>
      </div>

      {/* Verdict Summary Banner */}
      <GlassCard
        className={`p-6 ${
          safetyResult.isSafe
            ? 'border-emerald-300 bg-emerald-50'
            : 'border-rose-300 bg-rose-50'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              {safetyResult.isSafe ? (
                <ShieldCheck className="h-6 w-6 text-emerald-700" />
              ) : (
                <ShieldAlert className="h-6 w-6 text-rose-700" />
              )}
              <h2 className="font-display text-xl font-bold text-slate-900">
                {safetyResult.headline}
              </h2>
            </div>
            <p className="max-w-[68ch] text-sm leading-relaxed text-slate-700">
              {appMode === 'beginner'
                ? safetyResult.beginnerExplanation
                : safetyResult.advancedExplanation}
            </p>
            {safetyResult.noteOnAlternatives && (
              <p className="text-xs font-medium text-sky-800">{safetyResult.noteOnAlternatives}</p>
            )}
          </div>

          {safetyResult.isSafe && (
            <div className="border-t border-emerald-300 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <div className="mb-1.5 text-xs font-bold tracking-wider text-emerald-800 uppercase">
                Final Available / Work Pool
              </div>
              <VectorChips values={safetyResult.finalWork} resourceNames={input.resourceNames} />
            </div>
          )}
        </div>
      </GlassCard>

      {/* Safe Sequence Chain */}
      {safetyResult.isSafe ? (
        <div className="space-y-6">
          <section className="space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Ordered Safe Sequence
            </h3>
            {safetyResult.safeSequenceNames.length === 0 ? (
              <p className="text-sm text-slate-700">
                0 processes exist — vacuously safe with empty sequence &lt;&gt;.
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                {steps.map((step, idx) => {
                  const isActive = currentStepIndex === idx
                  const isCompleted = currentStepIndex >= idx
                  return (
                    <div key={step.stepIndex} className="flex items-center gap-3">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        onClick={() => setCurrentStepIndex(idx)}
                        className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                          isActive
                            ? 'border-emerald-600 bg-emerald-100 shadow-md shadow-slate-900/10'
                            : isCompleted
                              ? 'border-emerald-300 bg-emerald-50'
                              : 'border-slate-200 bg-white hover:border-sky-400'
                        }`}
                      >
                        <div className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                          Step {idx + 1}
                        </div>
                        <div className="font-display text-lg font-bold text-slate-900">
                          {step.chosenProcessName}
                        </div>
                        <div className="mt-1 font-mono text-xs text-slate-700">
                          Work → [{step.workAfter.join(', ')}]
                        </div>
                      </motion.button>
                      {idx < steps.length - 1 && (
                        <ArrowRight className="h-5 w-5 shrink-0 text-emerald-700" />
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Detailed Timeline Cards */}
          <div className="grid gap-4 md:grid-cols-2">
            {steps.map((step, idx) => {
              const pIdx = step.chosenProcessIndex ?? 0
              const needRow = safetyResult.need[pIdx] ?? []
              const allocRow = input.allocation[pIdx] ?? []
              return (
                <GlassCard
                  key={step.stepIndex}
                  className={`p-5 transition-all ${
                    currentStepIndex === idx ? 'border-emerald-500 ring-1 ring-emerald-500' : ''
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      Step {idx + 1}: {step.chosenProcessName}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStepIndex(idx)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-sky-800 hover:border-sky-500"
                    >
                      Focus Step
                    </button>
                  </div>

                  <p className="mb-3 text-xs leading-relaxed text-slate-700">
                    {appMode === 'beginner' ? step.beginnerSummary : step.advancedSummary}
                  </p>

                  <div className="grid gap-2 border-t border-slate-200 pt-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-slate-600">Need[{step.chosenProcessName}]:</span>
                      <VectorChips values={needRow} resourceNames={input.resourceNames} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-slate-600">Work Before:</span>
                      <VectorChips values={step.workBefore} resourceNames={input.resourceNames} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-slate-600">Returned Allocation:</span>
                      <VectorChips values={allocRow} resourceNames={input.resourceNames} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2">
                      <span className="font-semibold text-emerald-800">Work After:</span>
                      <VectorChips
                        values={step.workAfter}
                        resourceNames={input.resourceNames}
                        highlightDiffFrom={step.workBefore}
                      />
                    </div>
                  </div>
                </GlassCard>
              )
            })}
          </div>

          {/* Interactive Alternative Sequence Verifier */}
          {input.processNames.length >= 2 && (
            <GlassCard className="space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Test Alternative Safe Sequences
                  </h3>
                  <p className="text-xs text-slate-600">
                    Click processes in any order to test whether an alternative execution order is
                    also safe (for example, starting with P3 or choosing P4 before P0).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomOrder([])}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {input.processNames.map((pName, i) => (
                  <button
                    key={pName}
                    type="button"
                    disabled={customOrder.includes(i)}
                    onClick={() => setCustomOrder((prev) => [...prev, i])}
                    className="rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-2 font-mono text-xs font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-35"
                  >
                    + {pName}
                  </button>
                ))}
              </div>

              <div className="rounded-lg bg-slate-100 px-3 py-2.5 font-mono text-xs font-semibold text-slate-900">
                Candidate:{' '}
                {customOrder.length === 0
                  ? '(select processes above)'
                  : customOrder.map((i) => input.processNames[i]).join(' → ')}
              </div>

              {customCheck && (
                <div
                  className={`rounded-lg p-3 text-xs ${
                    customCheck.valid
                      ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-300'
                      : 'bg-rose-50 text-rose-900 ring-1 ring-rose-300'
                  }`}
                >
                  <strong>{customCheck.valid ? 'VALID SAFE SEQUENCE: ' : 'INVALID ORDER: '}</strong>
                  {customCheck.reason}
                </div>
              )}
            </GlassCard>
          )}
        </div>
      ) : (
        /* Unsafe Diagnostic Breakdown */
        <section className="space-y-4">
          <div>
            <h3 className="font-display text-lg font-bold text-rose-800">
              Why No Unfinished Process Could Proceed
            </h3>
            <p className="mt-1 text-sm text-slate-700">
              At the stopping point, the pool held{' '}
              <span className="font-mono font-bold text-slate-900">
                [{safetyResult.finalWork.join(', ')}]
              </span>
              . Each remaining process had at least one resource need higher than what was available:
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {safetyResult.steps[safetyResult.steps.length - 1]?.evaluations
              .filter((e) => !e.alreadyFinished)
              .map((ev) => (
                <GlassCard
                  key={ev.processIndex}
                  className="border-rose-300 bg-rose-50/75 p-4 text-xs"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {ev.processName}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-800">
                      <XCircle className="h-3.5 w-3.5" />
                      Blocked
                    </span>
                  </div>
                  <p className="mb-3 leading-relaxed text-slate-700">
                    {appMode === 'beginner' ? ev.beginnerReason : ev.advancedReason}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {ev.resourceChecks.map((rc) => (
                      <span
                        key={rc.resourceIndex}
                        className={`rounded-md px-2 py-0.5 font-mono text-xs ${
                          rc.satisfied
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-rose-100 text-rose-900'
                        }`}
                      >
                        {rc.resourceName}: Need {rc.need} vs Work {rc.work}
                        {!rc.satisfied ? ` (short ${rc.shortage})` : ' ✓'}
                      </span>
                    ))}
                  </div>
                </GlassCard>
              ))}
          </div>
        </section>
      )}
    </div>
  )
}
