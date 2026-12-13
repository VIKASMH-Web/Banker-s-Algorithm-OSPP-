import { useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  XCircle,
} from 'lucide-react'
import { useSimulation } from '../../hooks/useSimulation'
import type { PlaybackSpeed } from '../../types/simulation'
import { GlassCard, StatusBadge, VectorChips } from '../common/UI'

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 2, 4]

export function StepExecutionPanel({ compact = false }: { compact?: boolean }) {
  const {
    input,
    safetyResult,
    hasChecked,
    appMode,
    currentStepIndex,
    isPlaying,
    playbackSpeed,
    setPlaybackSpeed,
    startPlayback,
    pausePlayback,
    resumePlayback,
    nextStep,
    prevStep,
    resetPlayback,
    replayPlayback,
    setCurrentStepIndex,
  } = useSimulation()

  const steps = safetyResult.steps
  const activeStep = currentStepIndex >= 0 ? steps[currentStepIndex] ?? null : null
  const workToDisplay = activeStep
    ? activeStep.workAfter
    : safetyResult.validation.normalizedAvailable
  const finishToDisplay = activeStep
    ? activeStep.finishAfter
    : input.processNames.map(() => false)

  useEffect(() => {
    if (compact) return
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        nextStep()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prevStep()
      } else if (e.key === ' ') {
        e.preventDefault()
        if (isPlaying) pausePlayback()
        else if (currentStepIndex < 0) startPlayback()
        else resumePlayback()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    compact,
    currentStepIndex,
    isPlaying,
    nextStep,
    pausePlayback,
    prevStep,
    resumePlayback,
    startPlayback,
  ])

  return (
    <GlassCard className="p-5 sm:p-6">
      {/* Header + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Step-by-Step Safety Execution
          </h2>
          <p className="text-xs text-slate-600">
            {currentStepIndex < 0
              ? 'Initial state before scanning processes (Work = Available).'
              : `Step ${currentStepIndex + 1} of ${steps.length}`}
          </p>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs">
          <span className="px-2 font-medium text-slate-600">Speed:</span>
          {SPEEDS.map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setPlaybackSpeed(spd)}
              className={`rounded-lg px-2 py-1 font-mono font-semibold transition ${
                playbackSpeed === spd
                  ? 'bg-white text-sky-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>

      {/* Transport Buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {currentStepIndex < 0 ? (
          <button
            type="button"
            onClick={startPlayback}
            disabled={!safetyResult.valid || steps.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Start</span>
          </button>
        ) : isPlaying ? (
          <button
            type="button"
            onClick={pausePlayback}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
          >
            <Pause className="h-3.5 w-3.5" />
            <span>Pause</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={resumePlayback}
            disabled={!safetyResult.valid || steps.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Resume</span>
          </button>
        )}

        <button
          type="button"
          onClick={prevStep}
          disabled={currentStepIndex < 0}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-500 disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Previous</span>
        </button>

        <button
          type="button"
          onClick={nextStep}
          disabled={!safetyResult.valid || currentStepIndex >= steps.length - 1}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-500 disabled:opacity-40"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={replayPlayback}
          disabled={!safetyResult.valid || steps.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-500 disabled:opacity-40"
        >
          <SkipBack className="h-3.5 w-3.5" />
          <span>Replay</span>
        </button>

        <button
          type="button"
          onClick={resetPlayback}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-400"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>

        {!hasChecked && (
          <StatusBadge tone="warning">Edited — click CHECK SAFE STATE to refresh</StatusBadge>
        )}
      </div>

      {/* Step Scrubber Pills */}
      {steps.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={resetPlayback}
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
              currentStepIndex === -1
                ? 'border-sky-400 bg-sky-50 text-sky-900'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
            }`}
          >
            Init
          </button>
          {steps.map((s, idx) => (
            <button
              key={s.stepIndex}
              type="button"
              onClick={() => setCurrentStepIndex(idx)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition ${
                currentStepIndex === idx
                  ? s.chosenProcessIndex !== null
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                    : 'border-rose-400 bg-rose-50 text-rose-900'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
              }`}
            >
              {s.chosenProcessName ? `${idx + 1}: ${s.chosenProcessName}` : `${idx + 1}: Stuck`}
            </button>
          ))}
        </div>
      )}

      {/* Work Vector + Finish Vector Snapshot */}
      <div className="mt-5 grid gap-5 border-y border-slate-200 py-4 md:grid-cols-2">
        <motion.div
          key={`work-${currentStepIndex}`}
          initial={{ opacity: 0.75, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold tracking-wider text-sky-800 uppercase">
              Current Work Pool
            </span>
            {activeStep && activeStep.chosenProcessName && (
              <span className="font-mono text-xs font-semibold text-emerald-700">
                +{activeStep.chosenProcessName} Allocation
              </span>
            )}
          </div>
          <VectorChips
            values={workToDisplay}
            resourceNames={input.resourceNames}
            highlightDiffFrom={activeStep ? activeStep.workBefore : undefined}
          />
        </motion.div>

        <div className="space-y-2 md:border-l md:border-slate-200 md:pl-5">
          <div className="text-xs font-bold tracking-wider text-slate-700 uppercase">
            Finish Status Array
          </div>
          <div className="flex flex-wrap gap-1.5">
            {input.processNames.map((pName, i) => {
              const done = finishToDisplay[i] ?? false
              const chosenNow = activeStep?.chosenProcessIndex === i
              return (
                <span
                  key={pName}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${
                    chosenNow
                      ? 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-500'
                      : done
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {pName}: {done ? 'T' : 'F'}
                </span>
              )
            })}
          </div>
        </div>
      </div>

      {/* Active Step Decision & Process Evaluations */}
      {activeStep ? (
        <div className="mt-4 space-y-4">
          <div
            className={`border-l-2 pl-4 text-sm ${
              activeStep.chosenProcessIndex !== null
                ? 'border-emerald-600 text-slate-800'
                : 'border-rose-600 text-slate-800'
            }`}
          >
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-slate-900">
                {activeStep.chosenProcessIndex !== null
                  ? `Step ${activeStep.stepIndex + 1}: ${activeStep.chosenProcessName} Executed & Returned Resources`
                  : `Step ${activeStep.stepIndex + 1}: Algorithm Halted (No Eligible Process)`}
              </span>
              {activeStep.eligibleProcessIndices.length > 0 && (
                <span className="font-mono text-xs font-semibold text-sky-800">
                  Runnable:{' '}
                  {activeStep.eligibleProcessIndices
                    .map((idx) => input.processNames[idx])
                    .join(', ')}
                </span>
              )}
            </div>
            <p className="max-w-[68ch] text-xs leading-relaxed text-slate-700 sm:text-sm">
              {appMode === 'beginner' ? activeStep.beginnerSummary : activeStep.advancedSummary}
            </p>
          </div>

          {!compact && (
            <div className="space-y-2 border-t border-slate-200 pt-4">
              <div className="text-xs font-bold tracking-wider text-slate-600 uppercase">
                Process-by-Process Evaluation (at Work = [{activeStep.workBefore.join(', ')}])
              </div>
              <div className="divide-y divide-slate-200">
                {activeStep.evaluations.map((ev) => (
                  <div
                    key={ev.processIndex}
                    className="flex flex-col gap-1 py-2.5 text-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                  >
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="font-mono font-bold text-slate-900">{ev.processName}</span>
                      {ev.alreadyFinished ? (
                        <span className="text-xs font-medium text-slate-500">Finished</span>
                      ) : ev.eligible ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Eligible
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                          <XCircle className="h-3.5 w-3.5" />
                          Blocked
                        </span>
                      )}
                    </div>
                    <p className="max-w-[65ch] leading-relaxed text-slate-700">
                      {appMode === 'beginner' ? ev.beginnerReason : ev.advancedReason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="mt-4 max-w-[68ch] text-xs leading-relaxed text-slate-700 sm:text-sm">
          Press <strong>Start</strong> or <strong>Next</strong> (or use{' '}
          <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
            Space
          </kbd>{' '}
          /{' '}
          <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
            ←
          </kbd>{' '}
          <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
            →
          </kbd>
          ) to step through how the Banker compares each process&apos;s <code>Need</code> against{' '}
          <code>Work</code>, executes eligible processes, and collects their returned{' '}
          <code>Allocation</code>.
        </p>
      )}
    </GlassCard>
  )
}
