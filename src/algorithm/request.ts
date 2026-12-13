import type { RequestStage, ResourceRequestResult, SystemInput } from '../types/simulation'
import {
  calculateNeed,
  cloneSystemInput,
  cloneVector,
  runSafetyAlgorithm,
  validateSystemState,
} from './banker'

function formatVec(v: readonly number[]): string {
  return `[${v.join(', ')}]`
}

function isNonNegativeInt(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v) && v >= 0
}

export function evaluateResourceRequest(
  input: SystemInput,
  processIndex: number,
  requestVector: readonly number[]
): ResourceRequestResult {
  const beforeInput = cloneSystemInput(input)
  const validation = validateSystemState(beforeInput)
  const beforeNeed = validation.valid
    ? calculateNeed(beforeInput.allocation, beforeInput.max)
    : []
  const reqCopy = cloneVector(requestVector)
  const m = beforeInput.resourceNames.length
  const n = beforeInput.processNames.length
  const pName = beforeInput.processNames[processIndex] ?? `P${processIndex}`

  if (
    !validation.valid ||
    processIndex < 0 ||
    processIndex >= n ||
    reqCopy.length !== m ||
    reqCopy.some((v) => !isNonNegativeInt(v))
  ) {
    return {
      validInput: false,
      granted: false,
      rejectionStage: null,
      processIndex,
      processName: pName,
      request: reqCopy,
      beforeInput,
      beforeNeed,
      tentativeInput: null,
      tentativeNeed: null,
      afterInput: cloneSystemInput(beforeInput),
      tentativeSafety: null,
      stages: [
        {
          stageNumber: 1,
          title: 'Validate Request & System State',
          status: 'failed',
          beginnerDetail: 'Fix system validation errors or enter non-negative integers for the request.',
          advancedDetail: 'Invalid system matrices, process index, or request vector.',
        },
      ],
      summaryBeginner: 'Cannot process request because the current system or request values are invalid.',
      summaryAdvanced: 'Request evaluation aborted due to invalid input state or request vector.',
    }
  }

  const currentAvailable = cloneVector(validation.normalizedAvailable)
  const processNeed = cloneVector(beforeNeed[processIndex] ?? [])
  const stages: RequestStage[] = []

  // Stage 1: Request <= Need[i]
  const exceedsNeedResources: string[] = []
  for (let j = 0; j < m; j++) {
    if (reqCopy[j] > processNeed[j]) {
      const rName = beforeInput.resourceNames[j] ?? `R${j}`
      exceedsNeedResources.push(`${rName} (requested ${reqCopy[j]} > Need ${processNeed[j]})`)
    }
  }

  if (exceedsNeedResources.length > 0) {
    stages.push(
      {
        stageNumber: 1,
        title: 'Check Request <= Need',
        status: 'failed',
        beginnerDetail: `${pName} asked for more than its declared remaining loan limit: ${exceedsNeedResources.join(', ')}.`,
        advancedDetail: `Request = ${formatVec(reqCopy)} exceeds Need[${processIndex}] = ${formatVec(processNeed)} on ${exceedsNeedResources.join(', ')}.`,
      },
      {
        stageNumber: 2,
        title: 'Check Request <= Available',
        status: 'skipped',
        beginnerDetail: 'Skipped because the request exceeded the maximum declared need.',
        advancedDetail: 'Skipped after Stage 1 rejection.',
      },
      {
        stageNumber: 3,
        title: 'Temporarily Allocate (Copy)',
        status: 'skipped',
        beginnerDetail: 'No temporary allocation performed.',
        advancedDetail: 'Skipped.',
      },
      {
        stageNumber: 4,
        title: 'Update Available, Allocation & Need',
        status: 'skipped',
        beginnerDetail: 'System tables remain untouched.',
        advancedDetail: 'Skipped.',
      },
      {
        stageNumber: 5,
        title: 'Run Safety Algorithm',
        status: 'skipped',
        beginnerDetail: 'Safety check not needed.',
        advancedDetail: 'Skipped.',
      },
      {
        stageNumber: 6,
        title: 'Decision: Commit or Rollback',
        status: 'failed',
        beginnerDetail: 'Request REJECTED. Original system remains unchanged.',
        advancedDetail: 'Error condition: Request > Need. System unchanged.',
      }
    )

    return {
      validInput: true,
      granted: false,
      rejectionStage: 1,
      processIndex,
      processName: pName,
      request: reqCopy,
      beforeInput,
      beforeNeed,
      tentativeInput: null,
      tentativeNeed: null,
      afterInput: cloneSystemInput(beforeInput),
      tentativeSafety: null,
      stages,
      summaryBeginner: `Rejected at Step 1: ${pName} requested ${formatVec(reqCopy)}, which exceeds its remaining Need ${formatVec(processNeed)}.`,
      summaryAdvanced: `REJECTED (Stage 1): Request[${processIndex}] ${formatVec(reqCopy)} ≰ Need[${processIndex}] ${formatVec(processNeed)}.`,
    }
  }

  stages.push({
    stageNumber: 1,
    title: 'Check Request <= Need',
    status: 'passed',
    beginnerDetail: `${pName}'s request ${formatVec(reqCopy)} is within its remaining Need ${formatVec(processNeed)}.`,
    advancedDetail: `Request = ${formatVec(reqCopy)} <= Need[${processIndex}] = ${formatVec(processNeed)} passed.`,
  })

  // Stage 2: Request <= Available
  const exceedsAvailableResources: string[] = []
  for (let j = 0; j < m; j++) {
    if (reqCopy[j] > currentAvailable[j]) {
      const rName = beforeInput.resourceNames[j] ?? `R${j}`
      exceedsAvailableResources.push(`${rName} (requested ${reqCopy[j]} > Available ${currentAvailable[j]})`)
    }
  }

  if (exceedsAvailableResources.length > 0) {
    stages.push(
      {
        stageNumber: 2,
        title: 'Check Request <= Available',
        status: 'failed',
        beginnerDetail: `Not enough free resources in the bank right now: ${exceedsAvailableResources.join(', ')}. ${pName} must wait.`,
        advancedDetail: `Request = ${formatVec(reqCopy)} > Available = ${formatVec(currentAvailable)} on ${exceedsAvailableResources.join(', ')}.`,
      },
      {
        stageNumber: 3,
        title: 'Temporarily Allocate (Copy)',
        status: 'skipped',
        beginnerDetail: 'No temporary allocation performed.',
        advancedDetail: 'Skipped.',
      },
      {
        stageNumber: 4,
        title: 'Update Available, Allocation & Need',
        status: 'skipped',
        beginnerDetail: 'System tables remain untouched.',
        advancedDetail: 'Skipped.',
      },
      {
        stageNumber: 5,
        title: 'Run Safety Algorithm',
        status: 'skipped',
        beginnerDetail: 'Safety check not needed.',
        advancedDetail: 'Skipped.',
      },
      {
        stageNumber: 6,
        title: 'Decision: Commit or Rollback',
        status: 'failed',
        beginnerDetail: 'Request DENIED (process must wait). Original system remains unchanged.',
        advancedDetail: 'Insufficient Available resources. Request deferred; state unchanged.',
      }
    )

    return {
      validInput: true,
      granted: false,
      rejectionStage: 2,
      processIndex,
      processName: pName,
      request: reqCopy,
      beforeInput,
      beforeNeed,
      tentativeInput: null,
      tentativeNeed: null,
      afterInput: cloneSystemInput(beforeInput),
      tentativeSafety: null,
      stages,
      summaryBeginner: `Rejected at Step 2: The bank only has ${formatVec(currentAvailable)} available, so ${pName} must wait for ${formatVec(reqCopy)}.`,
      summaryAdvanced: `REJECTED (Stage 2): Request ${formatVec(reqCopy)} ≰ Available ${formatVec(currentAvailable)}.`,
    }
  }

  stages.push({
    stageNumber: 2,
    title: 'Check Request <= Available',
    status: 'passed',
    beginnerDetail: `The bank has enough free resources (${formatVec(currentAvailable)}) to cover ${formatVec(reqCopy)}.`,
    advancedDetail: `Request = ${formatVec(reqCopy)} <= Available = ${formatVec(currentAvailable)} passed.`,
  })

  // Stage 3 & 4: Temporarily allocate on a deep copy and update Available, Allocation, Need
  const tentativeInput = cloneSystemInput(beforeInput)
  for (let j = 0; j < m; j++) {
    tentativeInput.allocation[processIndex][j] += reqCopy[j]
  }
  const updatedAvailable = currentAvailable.map((a, j) => a - reqCopy[j])
  tentativeInput.available = updatedAvailable
  if (tentativeInput.supplyMode === 'total') {
    tentativeInput.total = cloneVector(validation.normalizedTotal)
  }

  const tentativeNeed = calculateNeed(tentativeInput.allocation, tentativeInput.max)

  stages.push({
    stageNumber: 3,
    title: 'Temporarily Allocate (Copy)',
    status: 'passed',
    beginnerDetail: `Created a safe sandbox copy and pretended to hand ${formatVec(reqCopy)} to ${pName}.`,
    advancedDetail: `Cloned state vectors before mutation to test tentative allocation for ${pName}.`,
  })

  stages.push({
    stageNumber: 4,
    title: 'Update Available, Allocation & Need',
    status: 'passed',
    beginnerDetail: `In the test copy: Available dropped to ${formatVec(updatedAvailable)}, ${pName}'s Allocation rose to ${formatVec(tentativeInput.allocation[processIndex])}, and its Need dropped to ${formatVec(tentativeNeed[processIndex])}.`,
    advancedDetail: `Available <- ${formatVec(updatedAvailable)}; Allocation[${processIndex}] <- ${formatVec(tentativeInput.allocation[processIndex])}; Need[${processIndex}] <- ${formatVec(tentativeNeed[processIndex])}.`,
  })

  // Stage 5: Run Safety Algorithm on tentative state
  const tentativeSafety = runSafetyAlgorithm(tentativeInput)

  if (tentativeSafety.isSafe) {
    stages.push({
      stageNumber: 5,
      title: 'Run Safety Algorithm',
      status: 'passed',
      beginnerDetail: `Result is SAFE! A safe sequence exists: ${tentativeSafety.safeSequenceNames.join(' -> ')}.`,
      advancedDetail: `Safety check returned SAFE with sequence <${tentativeSafety.safeSequenceNames.join(', ')}>.`,
    })
    stages.push({
      stageNumber: 6,
      title: 'Decision: Commit or Rollback',
      status: 'passed',
      beginnerDetail: `Request GRANTED! The temporary changes are committed to the real system.`,
      advancedDetail: `GRANTED: Tentative state is safe. Committed updated Available, Allocation, and Need.`,
    })

    return {
      validInput: true,
      granted: true,
      rejectionStage: null,
      processIndex,
      processName: pName,
      request: reqCopy,
      beforeInput,
      beforeNeed,
      tentativeInput,
      tentativeNeed,
      afterInput: cloneSystemInput(tentativeInput),
      tentativeSafety,
      stages,
      summaryBeginner: `Request GRANTED! Granting ${formatVec(reqCopy)} to ${pName} keeps the system in a SAFE state (${tentativeSafety.safeSequenceNames.join(' -> ')}).`,
      summaryAdvanced: `GRANTED (Stage 6): Post-allocation state is SAFE <${tentativeSafety.safeSequenceNames.join(', ')}>. State committed.`,
    }
  }

  stages.push({
    stageNumber: 5,
    title: 'Run Safety Algorithm',
    status: 'failed',
    beginnerDetail: `Result is UNSAFE! After granting ${formatVec(reqCopy)}, processes ${tentativeSafety.unfinishedNames.join(', ')} could get stranded with no safe order.`,
    advancedDetail: `Safety check returned UNSAFE. Unfinished processes: {${tentativeSafety.unfinishedNames.join(', ')}}.`,
  })
  stages.push({
    stageNumber: 6,
    title: 'Decision: Commit or Rollback',
    status: 'failed',
    beginnerDetail: `Request REJECTED & ROLLED BACK! The sandbox test is discarded and the original system stays untouched.`,
    advancedDetail: `ROLLBACK (Stage 5 UNSAFE): Tentative allocation discarded; original matrices restored unchanged.`,
  })

  return {
    validInput: true,
    granted: false,
    rejectionStage: 5,
    processIndex,
    processName: pName,
    request: reqCopy,
    beforeInput,
    beforeNeed,
    tentativeInput,
    tentativeNeed,
    afterInput: cloneSystemInput(beforeInput),
    tentativeSafety,
    stages,
    summaryBeginner: `Request REJECTED & ROLLED BACK! Granting ${formatVec(reqCopy)} to ${pName} would leave the system UNSAFE, so the original state is preserved.`,
    summaryAdvanced: `REJECTED & ROLLED BACK (Stage 5): Tentative state is UNSAFE. Original system preserved without mutation.`,
  }
}
