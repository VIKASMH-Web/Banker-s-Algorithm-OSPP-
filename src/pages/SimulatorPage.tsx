import { ArrowRight, Box, GitBranch, Send, ShieldAlert, ShieldCheck } from 'lucide-react'
import { GlassCard, VectorChips } from '../components/common/UI'
import { StepExecutionPanel } from '../components/execution/StepExecutionPanel'
import { MatrixEditor } from '../components/simulator/MatrixEditor'
import { useSimulation } from '../hooks/useSimulation'
import { BankerScene } from '../three/BankerScene'

export function SimulatorPage() {
  const { safetyResult, hasChecked, appMode, input, navigate } = useSimulation()

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold tracking-[-0.025em] text-slate-900 sm:text-4xl">
            Banker&apos;s Algorithm Simulator
          </h1>
          <p className="max-w-[65ch] text-sm text-slate-700">
            Modify processes, resources, Allocation, Maximum, and Available or Total values, then
            check whether the operating system is in a safe state.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('visualization')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-100"
          >
            <Box className="h-4 w-4" />
            <span>Full 3D Lab</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('sequence')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-sky-400"
          >
            <GitBranch className="h-4 w-4" />
            <span>Safe Sequence View</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('request')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-sky-400"
          >
            <Send className="h-4 w-4" />
            <span>Test Resource Request</span>
          </button>
        </div>
      </div>

      {/* Matrix Editor */}
      <MatrixEditor />

      {/* Safety Verdict Banner */}
      {hasChecked && safetyResult.valid && (
        <GlassCard
          className={`p-5 sm:p-6 ${
            safetyResult.isSafe
              ? 'border-emerald-300 bg-emerald-50'
              : 'border-rose-300 bg-rose-50'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {safetyResult.isSafe ? (
                  <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-700" />
                ) : (
                  <ShieldAlert className="h-6 w-6 shrink-0 text-rose-700" />
                )}
                <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                  {safetyResult.headline}
                </h2>
              </div>

              <p className="max-w-[68ch] text-sm leading-relaxed text-slate-700">
                {appMode === 'beginner'
                  ? safetyResult.beginnerExplanation
                  : safetyResult.advancedExplanation}
              </p>

              {safetyResult.noteOnAlternatives && (
                <p className="max-w-[68ch] text-xs font-medium text-sky-800">
                  {safetyResult.noteOnAlternatives}
                </p>
              )}
            </div>

            {safetyResult.isSafe && safetyResult.safeSequenceNames.length > 0 && (
              <div className="space-y-2.5 border-t border-emerald-300 pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                <div className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                  Found Safe Sequence
                </div>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-sm font-bold text-slate-900">
                  {safetyResult.safeSequenceNames.map((name, idx) => (
                    <span key={name} className="inline-flex items-center gap-1.5">
                      <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-900">
                        {name}
                      </span>
                      {idx < safetyResult.safeSequenceNames.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 text-emerald-700" />
                      )}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-medium text-slate-700">Final Work:</span>
                  <VectorChips
                    values={safetyResult.finalWork}
                    resourceNames={input.resourceNames}
                  />
                </div>
              </div>
            )}
          </div>
        </GlassCard>
      )}

      {/* Synchronized Step Execution + 3D Scene Split */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <StepExecutionPanel />
        </div>
        <div className="space-y-3 xl:col-span-5">
          <BankerScene heightClass="h-[420px] xl:h-[560px]" />
        </div>
      </div>
    </div>
  )
}
