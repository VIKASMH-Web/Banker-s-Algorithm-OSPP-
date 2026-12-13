import type {
  ProcessEvaluation,
  ResourceCheckDetail,
  SafetyResult,
  SafetyStep,
  SystemInput,
  ValidationIssue,
  ValidationResult,
} from '../types/simulation'

export function cloneVector(vector: readonly number[]): number[] {
  return [...vector]
}

export function cloneMatrix(matrix: readonly (readonly number[])[]): number[][] {
  return matrix.map((row) => [...row])
}

export function cloneSystemInput(input: SystemInput): SystemInput {
  return {
    processNames: [...input.processNames],
    resourceNames: [...input.resourceNames],
    allocation: cloneMatrix(input.allocation),
    max: cloneMatrix(input.max),
    available: cloneVector(input.available),
    total: input.total ? cloneVector(input.total) : undefined,
    supplyMode: input.supplyMode ?? 'available',
  }
}

function isValidNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value) && value >= 0
}

export function calculateAllocatedSums(allocation: readonly (readonly number[])[], resourceCount: number): number[] {
  const sums = Array.from({ length: resourceCount }, () => 0)
  for (let i = 0; i < allocation.length; i++) {
    for (let j = 0; j < resourceCount; j++) {
      const val = allocation[i]?.[j] ?? 0
      sums[j] += Number.isFinite(val) ? val : 0
    }
  }
  return sums
}

export function calculateNeed(
  allocation: readonly (readonly number[])[],
  max: readonly (readonly number[])[]
): number[][] {
  return max.map((maxRow, i) =>
    maxRow.map((maxVal, j) => {
      const allocVal = allocation[i]?.[j] ?? 0
      return maxVal - allocVal
    })
  )
}

export function calculateAvailableFromTotal(
  total: readonly number[],
  allocation: readonly (readonly number[])[]
): number[] {
  const sums = calculateAllocatedSums(allocation, total.length)
  return total.map((totalVal, j) => totalVal - sums[j])
}

export function validateSystemState(input: SystemInput): ValidationResult {
  const issues: ValidationIssue[] = []
  const processCount = input.processNames.length
  const resourceCount = input.resourceNames.length

  if (resourceCount < 1) {
    issues.push({
      field: 'dimensions',
      message: 'At least 1 resource type is required.',
    })
  }

  if (processCount < 0) {
    issues.push({
      field: 'dimensions',
      message: 'Process count cannot be negative.',
    })
  }

  if (input.allocation.length !== processCount) {
    issues.push({
      field: 'dimensions',
      message: `Allocation matrix must have ${processCount} row(s), found ${input.allocation.length}.`,
    })
  }

  if (input.max.length !== processCount) {
    issues.push({
      field: 'dimensions',
      message: `Maximum matrix must have ${processCount} row(s), found ${input.max.length}.`,
    })
  }

  for (let i = 0; i < processCount; i++) {
    const pName = input.processNames[i] ?? `P${i}`
    const allocRow = input.allocation[i]
    const maxRow = input.max[i]

    if (!allocRow || allocRow.length !== resourceCount) {
      issues.push({
        field: 'dimensions',
        row: i,
        message: `${pName} Allocation row must have ${resourceCount} column(s).`,
      })
    }
    if (!maxRow || maxRow.length !== resourceCount) {
      issues.push({
        field: 'dimensions',
        row: i,
        message: `${pName} Maximum row must have ${resourceCount} column(s).`,
      })
    }

    if (allocRow && maxRow && allocRow.length === resourceCount && maxRow.length === resourceCount) {
      for (let j = 0; j < resourceCount; j++) {
        const rName = input.resourceNames[j] ?? `R${j}`
        const allocVal = allocRow[j]
        const maxVal = maxRow[j]

        if (!isValidNonNegativeInt(allocVal)) {
          issues.push({
            field: 'allocation',
            row: i,
            col: j,
            message: `Allocation[${pName}][${rName}] must be a non-negative integer.`,
          })
        }
        if (!isValidNonNegativeInt(maxVal)) {
          issues.push({
            field: 'max',
            row: i,
            col: j,
            message: `Maximum[${pName}][${rName}] must be a non-negative integer.`,
          })
        }
        if (isValidNonNegativeInt(allocVal) && isValidNonNegativeInt(maxVal) && allocVal > maxVal) {
          issues.push({
            field: 'allocation',
            row: i,
            col: j,
            message: `${pName} has Allocation (${allocVal}) > Maximum (${maxVal}) for ${rName}.`,
          })
        }
      }
    }
  }

  const supplyMode = input.supplyMode ?? 'available'
  const allocatedSums = calculateAllocatedSums(input.allocation, Math.max(0, resourceCount))
  let normalizedAvailable: number[] = []
  let normalizedTotal: number[] = []

  if (supplyMode === 'total') {
    const total = input.total ?? []
    if (total.length !== resourceCount) {
      issues.push({
        field: 'dimensions',
        message: `Total vector must have ${resourceCount} resource column(s).`,
      })
    } else {
      for (let j = 0; j < resourceCount; j++) {
        const rName = input.resourceNames[j] ?? `R${j}`
        const tVal = total[j]
        if (!isValidNonNegativeInt(tVal)) {
          issues.push({
            field: 'total',
            col: j,
            message: `Total[${rName}] must be a non-negative integer.`,
          })
        } else if (tVal < allocatedSums[j]) {
          issues.push({
            field: 'total',
            col: j,
            message: `Total ${rName} (${tVal}) cannot be less than total allocated (${allocatedSums[j]}).`,
          })
        }
      }
      normalizedTotal = cloneVector(total)
      normalizedAvailable = total.map((t, j) => t - (allocatedSums[j] ?? 0))
    }
  } else {
    if (input.available.length !== resourceCount) {
      issues.push({
        field: 'dimensions',
        message: `Available vector must have ${resourceCount} resource column(s).`,
      })
    } else {
      for (let j = 0; j < resourceCount; j++) {
        const rName = input.resourceNames[j] ?? `R${j}`
        const aVal = input.available[j]
        if (!isValidNonNegativeInt(aVal)) {
          issues.push({
            field: 'available',
            col: j,
            message: `Available[${rName}] must be a non-negative integer.`,
          })
        }
      }
      normalizedAvailable = cloneVector(input.available)
      normalizedTotal = input.available.map((a, j) => a + (allocatedSums[j] ?? 0))
    }
  }

  const need =
    issues.some((iss) => iss.field === 'dimensions')
      ? []
      : calculateNeed(input.allocation, input.max)

  return {
    valid: issues.length === 0,
    issues,
    normalizedAvailable,
    normalizedTotal,
    need,
  }
}

function formatVector(values: readonly number[]): string {
  return `[${values.join(', ')}]`
}

function buildProcessEvaluation(
  processIndex: number,
  processName: string,
  resourceNames: readonly string[],
  needRow: readonly number[],
  work: readonly number[],
  alreadyFinished: boolean
): ProcessEvaluation {
  if (alreadyFinished) {
    return {
      processIndex,
      processName,
      alreadyFinished: true,
      eligible: false,
      resourceChecks: resourceNames.map((resourceName, j) => ({
        resourceIndex: j,
        resourceName,
        need: needRow[j] ?? 0,
        work: work[j] ?? 0,
        satisfied: true,
        shortage: 0,
      })),
      beginnerReason: `${processName} has already finished and returned its allocated resources.`,
      advancedReason: `Finish[${processIndex}] = true (already completed)`,
    }
  }

  const resourceChecks: ResourceCheckDetail[] = resourceNames.map((resourceName, j) => {
    const nVal = needRow[j] ?? 0
    const wVal = work[j] ?? 0
    const satisfied = nVal <= wVal
    return {
      resourceIndex: j,
      resourceName,
      need: nVal,
      work: wVal,
      satisfied,
      shortage: satisfied ? 0 : nVal - wVal,
    }
  })

  const unmet = resourceChecks.filter((c) => !c.satisfied)
  const eligible = unmet.length === 0

  if (eligible) {
    const comparisons = resourceChecks
      .map((c) => `${c.resourceName}: needs ${c.need} <= ${c.work} available`)
      .join(', ')
    return {
      processIndex,
      processName,
      alreadyFinished: false,
      eligible: true,
      resourceChecks,
      beginnerReason: `${processName} can safely finish because the pool covers every remaining need (${comparisons}).`,
      advancedReason: `Need[${processIndex}] = ${formatVector(needRow)} <= Work = ${formatVector(work)} (eligible)`,
    }
  }

  const shortageText = unmet
    .map((c) => `${c.need} units of ${c.resourceName} (only ${c.work} available, short by ${c.shortage})`)
    .join('; ')
  const advancedShortages = unmet
    .map((c) => `${c.resourceName}: ${c.need} > ${c.work}`)
    .join(', ')

  return {
    processIndex,
    processName,
    alreadyFinished: false,
    eligible: false,
    resourceChecks,
    beginnerReason: `${processName} must wait because it still needs ${shortageText}.`,
    advancedReason: `Need[${processIndex}] = ${formatVector(needRow)} > Work = ${formatVector(work)} [${advancedShortages}]`,
  }
}

export function runSafetyAlgorithm(input: SystemInput): SafetyResult {
  const safeCopy = cloneSystemInput(input)
  const validation = validateSystemState(safeCopy)

  if (!validation.valid) {
    return {
      valid: false,
      validation,
      isSafe: false,
      safeSequence: [],
      safeSequenceNames: [],
      finalWork: [],
      need: validation.need,
      steps: [],
      unfinishedIndices: [],
      unfinishedNames: [],
      headline: 'INVALID SYSTEM STATE — Fix validation errors before running safety check.',
      beginnerExplanation: validation.issues.map((i) => i.message).join(' '),
      advancedExplanation: `Validation failed with ${validation.issues.length} error(s).`,
      noteOnAlternatives: '',
    }
  }

  const n = safeCopy.processNames.length
  const need = cloneMatrix(validation.need)
  const alloc = cloneMatrix(safeCopy.allocation)
  let work = cloneVector(validation.normalizedAvailable)
  let finish = Array.from({ length: n }, () => false)

  if (n === 0) {
    return {
      valid: true,
      validation,
      isSafe: true,
      safeSequence: [],
      safeSequenceNames: [],
      finalWork: cloneVector(work),
      need: [],
      steps: [],
      unfinishedIndices: [],
      unfinishedNames: [],
      headline: 'SAFE STATE DETECTED — No active processes exist, so no deadlock can occur.',
      beginnerExplanation:
        'There are 0 processes waiting for resources. All system resources remain safely available in the pool.',
      advancedExplanation:
        'Vacuously safe for n = 0 processes: all Finish[i] = true holds trivially, Work = Available.',
      noteOnAlternatives: '',
    }
  }

  const safeSequence: number[] = []
  const safeSequenceNames: string[] = []
  const steps: SafetyStep[] = []

  while (safeSequence.length < n) {
    const workBefore = cloneVector(work)
    const finishBefore = [...finish]

    const evaluations: ProcessEvaluation[] = safeCopy.processNames.map((pName, i) =>
      buildProcessEvaluation(i, pName, safeCopy.resourceNames, need[i] ?? [], workBefore, finishBefore[i] ?? false)
    )

    const eligibleProcessIndices = evaluations.filter((e) => e.eligible).map((e) => e.processIndex)

    if (eligibleProcessIndices.length === 0) {
      const unfinished = finishBefore
        .map((done, idx) => ({ done, idx }))
        .filter((item) => !item.done)
        .map((item) => safeCopy.processNames[item.idx] ?? `P${item.idx}`)

      steps.push({
        stepIndex: steps.length,
        chosenProcessIndex: null,
        chosenProcessName: null,
        workBefore,
        workAfter: cloneVector(workBefore),
        finishBefore,
        finishAfter: [...finishBefore],
        eligibleProcessIndices: [],
        evaluations,
        beginnerSummary: `No remaining process (${unfinished.join(', ')}) can run with the current pool ${formatVector(workBefore)}. The state is unsafe because deadlock becomes possible if these processes request their full limits simultaneously.`,
        advancedSummary: `Stalled at Work = ${formatVector(workBefore)}: no i with Finish[i] = false satisfies Need[i] <= Work. Unfinished: {${unfinished.join(', ')}}.`,
      })
      break
    }

    const chosenIdx = eligibleProcessIndices[0]
    const chosenName = safeCopy.processNames[chosenIdx] ?? `P${chosenIdx}`
    const chosenAlloc = alloc[chosenIdx] ?? []
    const chosenNeed = need[chosenIdx] ?? []
    const workAfter = workBefore.map((w, j) => w + (chosenAlloc[j] ?? 0))
    const finishAfter = [...finishBefore]
    finishAfter[chosenIdx] = true

    safeSequence.push(chosenIdx)
    safeSequenceNames.push(chosenName)

    steps.push({
      stepIndex: steps.length,
      chosenProcessIndex: chosenIdx,
      chosenProcessName: chosenName,
      workBefore,
      workAfter,
      finishBefore,
      finishAfter,
      eligibleProcessIndices,
      evaluations,
      beginnerSummary: `${chosenName} needs ${formatVector(chosenNeed)}, which fits inside available pool ${formatVector(workBefore)}. ${chosenName} runs to completion and returns its held resources ${formatVector(chosenAlloc)}, growing the pool to ${formatVector(workAfter)}.`,
      advancedSummary: `Selected ${chosenName}: Need[${chosenIdx}] = ${formatVector(chosenNeed)} <= Work = ${formatVector(workBefore)}. Set Finish[${chosenIdx}] = true; Work <- Work + Allocation[${chosenIdx}] = ${formatVector(workBefore)} + ${formatVector(chosenAlloc)} = ${formatVector(workAfter)}.`,
    })

    work = workAfter
    finish = finishAfter
  }

  const isSafe = finish.every(Boolean)
  const unfinishedIndices = finish
    .map((done, idx) => (done ? -1 : idx))
    .filter((idx) => idx >= 0)
  const unfinishedNames = unfinishedIndices.map((idx) => safeCopy.processNames[idx] ?? `P${idx}`)

  if (isSafe) {
    return {
      valid: true,
      validation,
      isSafe: true,
      safeSequence,
      safeSequenceNames,
      finalWork: cloneVector(work),
      need,
      steps,
      unfinishedIndices: [],
      unfinishedNames: [],
      headline: 'SAFE STATE DETECTED — A valid safe sequence has been found.',
      beginnerExplanation: `Every process can finish without getting stuck by following the order ${safeSequenceNames.join(' -> ')}. At the end, all resources return to the bank (${formatVector(work)}).`,
      advancedExplanation: `All Finish[i] = true after ${steps.length} step(s). Verified safe sequence: <${safeSequenceNames.join(', ')}>. Final Work = ${formatVector(work)} equals Total system resources.`,
      noteOnAlternatives:
        n >= 2
          ? 'Multiple valid safe sequences may exist depending on which eligible process runs first; this is one verified sequence, not necessarily the only one.'
          : '',
    }
  }

  return {
    valid: true,
    validation,
    isSafe: false,
    safeSequence,
    safeSequenceNames,
    finalWork: cloneVector(work),
    need,
    steps,
    unfinishedIndices,
    unfinishedNames,
    headline: 'UNSAFE STATE DETECTED — No safe sequence exists.',
    beginnerExplanation: `The system cannot guarantee every process will finish. Processes ${unfinishedNames.join(', ')} do not have enough available resources to meet their maximum needs. Important: an unsafe state is NOT a deadlock yet — it means deadlock could happen if those processes actually demand their maximum remaining resources.`,
    advancedExplanation: `Safety algorithm terminated with Finish[i] = false for {${unfinishedNames.join(', ')}} at Work = ${formatVector(work)}. Unsafe state: deadlock is possible (not guaranteed/active) if remaining requests exceed Work.`,
    noteOnAlternatives: '',
  }
}

export interface SequenceVerificationResult {
  valid: boolean
  reason: string
  stepFailedAt?: number
  finalWork: number[]
}

export function verifySafeSequence(
  input: SystemInput,
  candidateSequence: readonly number[]
): SequenceVerificationResult {
  const safeCopy = cloneSystemInput(input)
  const validation = validateSystemState(safeCopy)
  if (!validation.valid) {
    return {
      valid: false,
      reason: 'System state is invalid.',
      finalWork: [],
    }
  }

  const n = safeCopy.processNames.length
  if (candidateSequence.length !== n) {
    return {
      valid: false,
      reason: `Sequence length (${candidateSequence.length}) does not match process count (${n}).`,
      finalWork: cloneVector(validation.normalizedAvailable),
    }
  }

  const seen = new Set<number>()
  for (const idx of candidateSequence) {
    if (!Number.isInteger(idx) || idx < 0 || idx >= n || seen.has(idx)) {
      return {
        valid: false,
        reason: `Sequence must contain each process P0..P${n - 1} exactly once.`,
        finalWork: cloneVector(validation.normalizedAvailable),
      }
    }
    seen.add(idx)
  }

  const work = cloneVector(validation.normalizedAvailable)
  const need = validation.need

  for (let step = 0; step < candidateSequence.length; step++) {
    const pIdx = candidateSequence[step]
    const pName = safeCopy.processNames[pIdx] ?? `P${pIdx}`
    const pNeed = need[pIdx] ?? []
    const pAlloc = safeCopy.allocation[pIdx] ?? []

    for (let j = 0; j < safeCopy.resourceNames.length; j++) {
      if ((pNeed[j] ?? 0) > (work[j] ?? 0)) {
        const rName = safeCopy.resourceNames[j] ?? `R${j}`
        return {
          valid: false,
          stepFailedAt: step,
          reason: `At step ${step + 1}, ${pName} needs ${pNeed[j]} unit(s) of ${rName}, but Work only has ${work[j]}.`,
          finalWork: cloneVector(work),
        }
      }
    }

    for (let j = 0; j < work.length; j++) {
      work[j] += pAlloc[j] ?? 0
    }
  }

  return {
    valid: true,
    reason: `Sequence <${candidateSequence.map((i) => safeCopy.processNames[i] ?? `P${i}`).join(', ')}> is a valid safe sequence.`,
    finalWork: cloneVector(work),
  }
}
