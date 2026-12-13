import { Layers } from 'lucide-react'
import { GlassCard } from '../components/common/UI'
import { StepExecutionPanel } from '../components/execution/StepExecutionPanel'
import { RESOURCE_COLORS } from '../data/theme'
import { useSimulation } from '../hooks/useSimulation'
import { BankerScene } from '../three/BankerScene'

export function Visualization3DPage() {
  const { input, safetyResult, appMode } = useSimulation()

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            3D Resource Allocation Visualization
          </h1>
          <p className="max-w-[65ch] text-sm text-slate-700">
            {appMode === 'beginner'
              ? 'Watch the central resource vault in 3D. Green capsules can finish safely and return their held cubes to the pool; amber/red rings show missing resources.'
              : 'Real-time WebGL visualization driven directly by Work, Allocation, Need, and Finish state snapshots.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs shadow-sm">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
            <Layers className="h-3.5 w-3.5 text-sky-700" />
            Resources:
          </span>
          {input.resourceNames.map((rName, j) => {
            const theme = RESOURCE_COLORS[j % RESOURCE_COLORS.length]
            return (
              <span
                key={rName}
                className={`inline-flex items-center gap-1.5 font-mono font-semibold ${theme.text}`}
              >
                <span>{rName}</span>
                <span className="text-xs opacity-80">({theme.shape})</span>
              </span>
            )
          })}
        </div>
      </div>

      <BankerScene heightClass="h-[460px] sm:h-[560px]" />

      <StepExecutionPanel />

      {!safetyResult.valid && (
        <GlassCard className="border-rose-300 bg-rose-50 p-4 text-sm text-rose-900">
          Current system matrices contain validation errors. Return to the Simulator tab to resolve
          them.
        </GlassCard>
      )}
    </div>
  )
}
