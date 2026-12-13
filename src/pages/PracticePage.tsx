import { useCallback, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Dices,
  RefreshCw,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react'
import {
  evaluateResourceRequest,
  generateRandomScenario,
  verifySafeSequence,
} from '../algorithm'
import { GlassCard, VectorChips } from '../components/common/UI'
import { useSimulation } from '../hooks/useSimulation'
import type { SafetyResult, SystemInput } from '../types/simulation'

type PracticeTab = 'mcq' | 'predict-safety' | 'next-eligible' | 'calc-need' | 'build-sequence' | 'request'

interface McqItem {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

const CONCEPT_MCQS: McqItem[] = [
  {
    id: 'mcq-1',
    question: 'In Banker’s Algorithm, how is the Need matrix computed?',
    options: [
      'Need[i][j] = Max[i][j] + Allocation[i][j]',
      'Need[i][j] = Max[i][j] - Allocation[i][j]',
      'Need[i][j] = Available[j] - Allocation[i][j]',
      'Need[i][j] = Total[j] - Max[i][j]',
    ],
    correctIndex: 1,
    explanation:
      'Remaining Need equals the declared maximum demand minus what the process already holds: Need = Max - Allocation.',
  },
  {
    id: 'mcq-2',
    question: 'When a process Pi finishes during the safety check, how does Work update?',
    options: [
      'Work = Work + Need[i]',
      'Work = Work + Max[i]',
      'Work = Work + Allocation[i]',
      'Work = Work - Allocation[i]',
    ],
    correctIndex: 2,
    explanation:
      'A finishing process returns the resources it was actually holding right now (Allocation[i]), never Need or Max.',
  },
  {
    id: 'mcq-3',
    question: 'What does an UNSAFE state mean?',
    options: [
      'A deadlock is guaranteed to exist immediately right now.',
      'The system cannot guarantee all processes can finish; deadlock is possible.',
      'All resources in the system are currently zero.',
      'One process exceeded its Maximum limit.',
    ],
    correctIndex: 1,
    explanation:
      'Unsafe means deadlock is possible if processes demand their full remaining Need, NOT that deadlock has already happened.',
  },
  {
    id: 'mcq-4',
    question: 'What happens if a resource request leaves the tentative state UNSAFE?',
    options: [
      'The request is granted anyway and processes wait.',
      'The OS kills the requesting process.',
      'The tentative allocation is rolled back and the request is rejected/deferred.',
      'Available becomes negative.',
    ],
    correctIndex: 2,
    explanation:
      'The Banker tests requests on a temporary copy; if the resulting state is unsafe, it rolls back and preserves the original safe state.',
  },
]

interface RandomChallengeState {
  input: SystemInput
  safety: SafetyResult
}

function makeScenario(guaranteeSafe?: boolean): RandomChallengeState {
  return generateRandomScenario({ processCount: 4, resourceCount: 3, guaranteeSafe })
}

export function PracticePage() {
  const { appMode } = useSimulation()
  const [tab, setTab] = useState<PracticeTab>('predict-safety')
  const [score, setScore] = useState(0)
  const [attempts, setAttempts] = useState(0)

  const [mcqIdx, setMcqIdx] = useState(0)
  const [mcqPicked, setMcqPicked] = useState<number | null>(null)

  const [safetyChallenge, setSafetyChallenge] = useState<RandomChallengeState>(() =>
    makeScenario()
  )
  const [safetyGuess, setSafetyGuess] = useState<'safe' | 'unsafe' | null>(null)

  const [eligibleChallenge, setEligibleChallenge] = useState<RandomChallengeState>(() =>
    makeScenario(true)
  )
  const [eligibleGuess, setEligibleGuess] = useState<number | null>(null)

  const [needChallenge, setNeedChallenge] = useState<RandomChallengeState>(() =>
    makeScenario()
  )
  const [needGuess, setNeedGuess] = useState<number[][]>(() =>
    needChallenge.safety.need.map((row) => row.map(() => 0))
  )
  const [needChecked, setNeedChecked] = useState(false)

  const [seqChallenge, setSeqChallenge] = useState<RandomChallengeState>(() =>
    makeScenario(true)
  )
  const [pickedSeq, setPickedSeq] = useState<number[]>([])
  const [seqFeedback, setSeqFeedback] = useState<{ valid: boolean; reason: string } | null>(null)

  const [reqChallenge, setReqChallenge] = useState(() => {
    const base = makeScenario(true)
    const pIdx = 0
    const pNeed = base.safety.need[pIdx] ?? [1, 1, 1]
    const req = pNeed.map((val, j) => Math.min(val, Math.max(0, (base.input.available[j] ?? 0))))
    const evalRes = evaluateResourceRequest(base.input, pIdx, req)
    return { base, pIdx, req, evalRes }
  })
  const [reqGuess, setReqGuess] = useState<'grant' | 'reject' | null>(null)

  const recordResult = useCallback((correct: boolean) => {
    setAttempts((a) => a + 1)
    if (correct) setScore((s) => s + 1)
  }, [])

  const newSafetyQuestion = () => {
    setSafetyChallenge(makeScenario())
    setSafetyGuess(null)
  }

  const newEligibleQuestion = () => {
    setEligibleChallenge(makeScenario(true))
    setEligibleGuess(null)
  }

  const newNeedQuestion = () => {
    const next = makeScenario()
    setNeedChallenge(next)
    setNeedGuess(next.safety.need.map((r) => r.map(() => 0)))
    setNeedChecked(false)
  }

  const newSeqQuestion = () => {
    setSeqChallenge(makeScenario(true))
    setPickedSeq([])
    setSeqFeedback(null)
  }

  const newReqQuestion = () => {
    const base = makeScenario(true)
    const pIdx = Math.floor(Math.random() * base.input.processNames.length)
    const pNeed = base.safety.need[pIdx] ?? []
    const mode = Math.random()
    const req = pNeed.map((needVal, j) => {
      if (mode < 0.3) return needVal + 1
      if (mode < 0.6) return Math.min(needVal, (base.input.available[j] ?? 0) + 1)
      return Math.min(needVal, base.input.available[j] ?? 0)
    })
    const evalRes = evaluateResourceRequest(base.input, pIdx, req)
    setReqChallenge({ base, pIdx, req, evalRes })
    setReqGuess(null)
  }

  const currentMcq = CONCEPT_MCQS[mcqIdx]
  const needAllCorrect = useMemo(() => {
    return needChallenge.safety.need.every((row, i) =>
      row.every((val, j) => needGuess[i]?.[j] === val)
    )
  }, [needChallenge.safety.need, needGuess])

  const tabs: { id: PracticeTab; label: string }[] = [
    { id: 'predict-safety', label: 'Safe vs Unsafe' },
    { id: 'next-eligible', label: 'Next Eligible' },
    { id: 'calc-need', label: 'Calculate Need' },
    { id: 'build-sequence', label: 'Build Safe Sequence' },
    { id: 'request', label: 'Resource Request' },
    { id: 'mcq', label: 'Concept Quiz' },
  ]

  const accuracy = attempts > 0 ? Math.round((score / attempts) * 100) : 0

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Quiz &amp; Practice Challenges
          </h1>
          <p className="max-w-[65ch] text-sm text-slate-700">
            Every scenario is generated dynamically and graded in real time by the verified
            Banker&apos;s Algorithm engine.
          </p>
        </div>

        <GlassCard className="flex items-center gap-4 px-4 py-3">
          <Trophy className="h-5 w-5 text-amber-600" />
          <div className="text-xs">
            <div className="text-slate-600">Session Score</div>
            <div className="font-mono text-base font-bold tabular-nums text-slate-900">
              {score} / {attempts} ({accuracy}%)
            </div>
          </div>
          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-emerald-600 transition-all"
              style={{ width: `${accuracy}%` }}
            />
          </div>
        </GlassCard>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? 'border-sky-400 bg-sky-50 text-sky-900'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. SAFE VS UNSAFE PREDICTION */}
      {tab === 'predict-safety' && (
        <GlassCard className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Challenge: Is This System Safe or Unsafe?
              </h2>
              <p className="text-xs text-slate-600">
                Inspect Available, Allocation, and Need, then predict whether a safe sequence exists.
              </p>
            </div>
            <button
              type="button"
              onClick={newSafetyQuestion}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-100"
            >
              <Dices className="h-3.5 w-3.5" />
              New Scenario
            </button>
          </div>

          <ScenarioPreviewTable
            input={safetyChallenge.input}
            need={safetyChallenge.safety.need}
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={safetyGuess !== null}
              onClick={() => {
                setSafetyGuess('safe')
                recordResult(safetyChallenge.safety.isSafe)
              }}
              className="rounded-xl border border-emerald-400 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-100 disabled:opacity-60"
            >
              SAFE STATE
            </button>
            <button
              type="button"
              disabled={safetyGuess !== null}
              onClick={() => {
                setSafetyGuess('unsafe')
                recordResult(!safetyChallenge.safety.isSafe)
              }}
              className="rounded-xl border border-rose-400 bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-900 hover:bg-rose-100 disabled:opacity-60"
            >
              UNSAFE STATE
            </button>
          </div>

          {safetyGuess !== null && (
            <FeedbackBox
              correct={
                (safetyGuess === 'safe') === safetyChallenge.safety.isSafe
              }
              message={
                appMode === 'beginner'
                  ? safetyChallenge.safety.beginnerExplanation
                  : safetyChallenge.safety.advancedExplanation
              }
            />
          )}
        </GlassCard>
      )}

      {/* 2. NEXT ELIGIBLE PROCESS */}
      {tab === 'next-eligible' && (
        <GlassCard className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Challenge: Find an Eligible Process
              </h2>
              <p className="text-xs text-slate-600">
                Which process can safely run right now with Available = [
                {eligibleChallenge.input.available.join(', ')}]?
              </p>
            </div>
            <button
              type="button"
              onClick={newEligibleQuestion}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              New Scenario
            </button>
          </div>

          <ScenarioPreviewTable
            input={eligibleChallenge.input}
            need={eligibleChallenge.safety.need}
          />

          <div className="flex flex-wrap gap-2.5">
            {eligibleChallenge.input.processNames.map((pName, i) => (
              <button
                key={pName}
                type="button"
                disabled={eligibleGuess !== null}
                onClick={() => {
                  setEligibleGuess(i)
                  const isEligible =
                    eligibleChallenge.safety.steps[0]?.eligibleProcessIndices.includes(i) ?? false
                  recordResult(isEligible)
                }}
                className="rounded-xl border border-sky-300 bg-white px-4 py-2 font-mono text-sm font-bold text-slate-900 hover:border-sky-600 disabled:opacity-60"
              >
                {pName}
              </button>
            ))}
          </div>

          {eligibleGuess !== null && (
            <FeedbackBox
              correct={
                eligibleChallenge.safety.steps[0]?.eligibleProcessIndices.includes(eligibleGuess) ??
                false
              }
              message={
                eligibleChallenge.safety.steps[0]?.evaluations[eligibleGuess]?.beginnerReason ?? ''
              }
            />
          )}
        </GlassCard>
      )}

      {/* 3. CALCULATE NEED MATRIX */}
      {tab === 'calc-need' && (
        <GlassCard className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Challenge: Calculate the Need Matrix
              </h2>
              <p className="text-xs text-slate-600">
                Fill in <code>Need[i][j] = Max[i][j] - Allocation[i][j]</code> for every cell.
              </p>
            </div>
            <button
              type="button"
              onClick={newNeedQuestion}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              New Matrix
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-separate border-spacing-y-1.5 text-xs">
              <thead>
                <tr className="text-slate-600">
                  <th className="px-3 py-2 text-left">Process</th>
                  <th className="px-3 py-2 text-center">Allocation</th>
                  <th className="px-3 py-2 text-center">Maximum</th>
                  <th className="px-3 py-2 text-center text-sky-800">Your Need Answer</th>
                </tr>
              </thead>
              <tbody>
                {needChallenge.input.processNames.map((pName, i) => (
                  <tr key={pName} className="bg-slate-50">
                    <td className="rounded-l-xl border-y border-l border-slate-200 px-3 py-2 font-mono font-bold text-slate-900">
                      {pName}
                    </td>
                    <td className="border-y border-slate-200 px-3 py-2 text-center font-mono text-slate-700">
                      [{(needChallenge.input.allocation[i] ?? []).join(', ')}]
                    </td>
                    <td className="border-y border-slate-200 px-3 py-2 text-center font-mono text-slate-700">
                      [{(needChallenge.input.max[i] ?? []).join(', ')}]
                    </td>
                    <td className="rounded-r-xl border-y border-r border-slate-200 px-3 py-2">
                      <div className="flex justify-center gap-1.5">
                        {needChallenge.input.resourceNames.map((rName, j) => {
                          const expected = needChallenge.safety.need[i]?.[j] ?? 0
                          const val = needGuess[i]?.[j] ?? 0
                          const isOk = needChecked && val === expected
                          const isBad = needChecked && val !== expected
                          return (
                            <input
                              key={rName}
                              type="number"
                              aria-label={`Need answer ${pName} ${rName}`}
                              value={val}
                              onChange={(e) => {
                                const num = Number(e.target.value) || 0
                                setNeedGuess((prev) =>
                                  prev.map((r, ri) =>
                                    ri === i ? r.map((c, ci) => (ci === j ? num : c)) : r
                                  )
                                )
                              }}
                              className={`w-11 rounded-lg border px-1 py-1 text-center font-mono text-xs font-bold ${
                                isOk
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                                  : isBad
                                    ? 'border-rose-500 bg-rose-50 text-rose-900'
                                    : 'border-slate-300 bg-white text-slate-900'
                              }`}
                            />
                          )
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            disabled={needChecked}
            onClick={() => {
              setNeedChecked(true)
              recordResult(needAllCorrect)
            }}
            className="rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-800 disabled:opacity-50"
          >
            Verify Need Matrix
          </button>

          {needChecked && (
            <FeedbackBox
              correct={needAllCorrect}
              message={
                needAllCorrect
                  ? 'Every Need cell matches Max[i][j] - Allocation[i][j]!'
                  : 'Some cells were off—cells highlighted in red show mismatches. Remember: Need = Max - Allocation.'
              }
            />
          )}
        </GlassCard>
      )}

      {/* 4. BUILD SAFE SEQUENCE */}
      {tab === 'build-sequence' && (
        <GlassCard className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Challenge: Build Any Valid Safe Sequence
              </h2>
              <p className="text-xs text-slate-600">
                Click processes in execution order. Any valid safe sequence is accepted and checked
                by full replay!
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPickedSeq([])
                  setSeqFeedback(null)
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Order
              </button>
              <button
                type="button"
                onClick={newSeqQuestion}
                className="inline-flex items-center gap-1 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                New Puzzle
              </button>
            </div>
          </div>

          <ScenarioPreviewTable
            input={seqChallenge.input}
            need={seqChallenge.safety.need}
          />

          <div className="flex flex-wrap gap-2">
            {seqChallenge.input.processNames.map((pName, i) => {
              const alreadyPicked = pickedSeq.includes(i)
              return (
                <button
                  key={pName}
                  type="button"
                  disabled={alreadyPicked || seqFeedback !== null}
                  onClick={() => setPickedSeq((prev) => [...prev, i])}
                  className="rounded-xl border border-sky-300 bg-white px-4 py-2 font-mono text-sm font-bold text-slate-900 hover:border-sky-600 disabled:opacity-35"
                >
                  + {pName}
                </button>
              )
            })}
          </div>

          <div className="rounded-xl bg-slate-100 p-3 text-xs">
            <span className="text-slate-600">Your Sequence: </span>
            <span className="font-mono font-bold text-sky-900">
              {pickedSeq.length === 0
                ? '(click processes above in order)'
                : pickedSeq.map((i) => seqChallenge.input.processNames[i]).join(' → ')}
            </span>
          </div>

          <button
            type="button"
            disabled={
              pickedSeq.length !== seqChallenge.input.processNames.length || seqFeedback !== null
            }
            onClick={() => {
              const res = verifySafeSequence(seqChallenge.input, pickedSeq)
              setSeqFeedback({ valid: res.valid, reason: res.reason })
              recordResult(res.valid)
            }}
            className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-40"
          >
            Check My Safe Sequence
          </button>

          {seqFeedback && (
            <FeedbackBox
              correct={seqFeedback.valid}
              message={`${seqFeedback.reason}${
                !seqFeedback.valid
                  ? ` (One valid sequence: ${seqChallenge.safety.safeSequenceNames.join(' → ')})`
                  : ''
              }`}
            />
          )}
        </GlassCard>
      )}

      {/* 5. RESOURCE REQUEST CHALLENGE */}
      {tab === 'request' && (
        <GlassCard className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Challenge: Grant or Reject This Request?
              </h2>
              <p className="text-xs text-slate-600">
                Process{' '}
                <strong className="text-sky-800">
                  {reqChallenge.base.input.processNames[reqChallenge.pIdx]}
                </strong>{' '}
                requests{' '}
                <strong className="font-mono text-slate-900">
                  [{reqChallenge.req.join(', ')}]
                </strong>
                . Should the Banker grant it?
              </p>
            </div>
            <button
              type="button"
              onClick={newReqQuestion}
              className="inline-flex items-center gap-1 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              New Request
            </button>
          </div>

          <ScenarioPreviewTable
            input={reqChallenge.base.input}
            need={reqChallenge.base.safety.need}
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={reqGuess !== null}
              onClick={() => {
                setReqGuess('grant')
                recordResult(reqChallenge.evalRes.granted)
              }}
              className="rounded-xl border border-emerald-400 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-100 disabled:opacity-60"
            >
              GRANT REQUEST
            </button>
            <button
              type="button"
              disabled={reqGuess !== null}
              onClick={() => {
                setReqGuess('reject')
                recordResult(!reqChallenge.evalRes.granted)
              }}
              className="rounded-xl border border-rose-400 bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-900 hover:bg-rose-100 disabled:opacity-60"
            >
              REJECT / ROLLBACK
            </button>
          </div>

          {reqGuess !== null && (
            <FeedbackBox
              correct={(reqGuess === 'grant') === reqChallenge.evalRes.granted}
              message={
                appMode === 'beginner'
                  ? reqChallenge.evalRes.summaryBeginner
                  : reqChallenge.evalRes.summaryAdvanced
              }
            />
          )}
        </GlassCard>
      )}

      {/* 6. CONCEPTUAL MCQS */}
      {tab === 'mcq' && (
        <GlassCard className="space-y-5 p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-sky-700 uppercase">
              Question {mcqIdx + 1} of {CONCEPT_MCQS.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setMcqIdx((i) => (i + 1) % CONCEPT_MCQS.length)
                setMcqPicked(null)
              }}
              className="rounded-xl border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-900"
            >
              Next Question
            </button>
          </div>

          <h2 className="font-display text-xl font-bold text-slate-900">{currentMcq.question}</h2>

          <div className="grid gap-2.5">
            {currentMcq.options.map((opt, idx) => {
              const isPicked = mcqPicked === idx
              const isCorrect = idx === currentMcq.correctIndex
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={mcqPicked !== null}
                  onClick={() => {
                    setMcqPicked(idx)
                    recordResult(isCorrect)
                  }}
                  className={`rounded-xl border p-3.5 text-left text-sm transition ${
                    mcqPicked === null
                      ? 'border-slate-200 bg-white text-slate-800 hover:border-sky-400'
                      : isCorrect
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                        : isPicked
                          ? 'border-rose-400 bg-rose-50 text-rose-950'
                          : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  {opt}
                </button>
              )
            })}
          </div>

          {mcqPicked !== null && (
            <FeedbackBox
              correct={mcqPicked === currentMcq.correctIndex}
              message={currentMcq.explanation}
            />
          )}
        </GlassCard>
      )}
    </div>
  )
}

function ScenarioPreviewTable({
  input,
  need,
}: {
  input: SystemInput
  need: number[][]
}) {
  return (
    <div className="space-y-3 border-t border-slate-200 pt-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-bold text-sky-800">Available Pool:</span>
        <VectorChips values={input.available} resourceNames={input.resourceNames} />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px] border-separate border-spacing-y-1 text-xs">
          <thead>
            <tr className="text-slate-600">
              <th className="px-3 py-1.5 text-left">Process</th>
              <th className="px-3 py-1.5 text-center">Allocation</th>
              <th className="px-3 py-1.5 text-center">Max</th>
              <th className="px-3 py-1.5 text-center text-emerald-800">Need</th>
            </tr>
          </thead>
          <tbody>
            {input.processNames.map((pName, i) => (
              <tr key={pName} className="bg-slate-50">
                <td className="rounded-l-lg border-y border-l border-slate-200 px-3 py-2 font-mono font-bold text-slate-900">
                  {pName}
                </td>
                <td className="border-y border-slate-200 px-3 py-2 text-center font-mono text-slate-700">
                  [{(input.allocation[i] ?? []).join(', ')}]
                </td>
                <td className="border-y border-slate-200 px-3 py-2 text-center font-mono text-slate-700">
                  [{(input.max[i] ?? []).join(', ')}]
                </td>
                <td className="rounded-r-lg border-y border-r border-slate-200 px-3 py-2 text-center font-mono font-bold text-emerald-800">
                  [{(need[i] ?? []).join(', ')}]
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function FeedbackBox({ correct, message }: { correct: boolean; message: string }) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
        correct
          ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
          : 'border-rose-300 bg-rose-50 text-rose-950'
      }`}
    >
      {correct ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
      ) : (
        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
      )}
      <div>
        <div className="font-bold">{correct ? 'Correct!' : 'Not quite — here is why:'}</div>
        <p className="mt-1 text-xs leading-relaxed sm:text-sm">{message}</p>
      </div>
    </div>
  )
}
