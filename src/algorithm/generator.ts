import type { SafetyResult, SystemInput } from '../types/simulation'
import { calculateAllocatedSums, runSafetyAlgorithm } from './banker'

export interface RandomScenarioOptions {
  processCount?: number
  resourceCount?: number
  guaranteeSafe?: boolean
  maxPerCell?: number
}

export interface GeneratedScenario {
  input: SystemInput
  safety: SafetyResult
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

const RESOURCE_LABELS = ['A', 'B', 'C', 'D', 'E', 'F']

function buildBaseRandomInput(
  processCount: number,
  resourceCount: number,
  maxPerCell: number,
  availableBias: 'low' | 'balanced' | 'high'
): SystemInput {
  const processNames = Array.from({ length: processCount }, (_, i) => `P${i}`)
  const resourceNames = Array.from(
    { length: resourceCount },
    (_, j) => RESOURCE_LABELS[j] ?? `R${j}`
  )

  const max: number[][] = []
  const allocation: number[][] = []

  for (let i = 0; i < processCount; i++) {
    const maxRow: number[] = []
    const allocRow: number[] = []
    for (let j = 0; j < resourceCount; j++) {
      const mVal = randomInt(1, maxPerCell)
      const aVal = randomInt(0, mVal)
      maxRow.push(mVal)
      allocRow.push(aVal)
    }
    max.push(maxRow)
    allocation.push(allocRow)
  }

  const available = Array.from({ length: resourceCount }, (_, j) => {
    const maxNeedInCol = Math.max(
      1,
      ...max.map((row, i) => row[j] - allocation[i][j])
    )
    if (availableBias === 'low') {
      return randomInt(0, Math.max(1, Math.floor(maxNeedInCol / 2)))
    }
    if (availableBias === 'high') {
      return randomInt(Math.max(1, Math.floor(maxNeedInCol / 2)), maxNeedInCol + 2)
    }
    return randomInt(1, Math.max(2, maxNeedInCol))
  })

  const allocatedSums = calculateAllocatedSums(allocation, resourceCount)
  const total = available.map((a, j) => a + allocatedSums[j])

  return {
    processNames,
    resourceNames,
    allocation,
    max,
    available,
    total,
    supplyMode: 'available',
  }
}

export function generateRandomScenario(options: RandomScenarioOptions = {}): GeneratedScenario {
  const processCount = Math.max(1, Math.min(8, options.processCount ?? randomInt(4, 5)))
  const resourceCount = Math.max(1, Math.min(6, options.resourceCount ?? 3))
  const maxPerCell = Math.max(2, options.maxPerCell ?? 7)

  const maxAttempts = 60
  let lastCandidate: GeneratedScenario | null = null

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const bias =
      options.guaranteeSafe === true
        ? attempt > 20
          ? 'high'
          : 'balanced'
        : options.guaranteeSafe === false
          ? 'low'
          : attempt % 2 === 0
            ? 'balanced'
            : 'low'

    const input = buildBaseRandomInput(processCount, resourceCount, maxPerCell, bias)
    const safety = runSafetyAlgorithm(input)
    lastCandidate = { input, safety }

    if (options.guaranteeSafe === undefined || safety.isSafe === options.guaranteeSafe) {
      return lastCandidate
    }
  }

  // Deterministic fallback adjustment when a strict safe/unsafe target didn't hit naturally
  if (lastCandidate && options.guaranteeSafe === true) {
    const adjusted = {
      ...lastCandidate.input,
      available: lastCandidate.input.resourceNames.map((_, j) =>
        Math.max(...lastCandidate.safety.need.map((row) => row[j] ?? 0))
      ),
    }
    const sums = calculateAllocatedSums(adjusted.allocation, resourceCount)
    adjusted.total = adjusted.available.map((a, j) => a + sums[j])
    return {
      input: adjusted,
      safety: runSafetyAlgorithm(adjusted),
    }
  }

  if (lastCandidate && options.guaranteeSafe === false) {
    const adjusted = {
      ...lastCandidate.input,
      max: lastCandidate.input.allocation.map((row) => row.map((v) => v + randomInt(2, 4))),
      available: Array.from({ length: resourceCount }, () => 0),
    }
    const sums = calculateAllocatedSums(adjusted.allocation, resourceCount)
    adjusted.total = adjusted.available.map((a, j) => a + sums[j])
    return {
      input: adjusted,
      safety: runSafetyAlgorithm(adjusted),
    }
  }

  const fallback = buildBaseRandomInput(processCount, resourceCount, maxPerCell, 'balanced')
  return { input: fallback, safety: runSafetyAlgorithm(fallback) }
}
