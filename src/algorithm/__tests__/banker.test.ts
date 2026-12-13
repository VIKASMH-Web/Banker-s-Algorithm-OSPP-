import { describe, expect, it } from 'vitest'
import {
  calculateAvailableFromTotal,
  calculateNeed,
  cloneSystemInput,
  evaluateResourceRequest,
  generateRandomScenario,
  runSafetyAlgorithm,
  validateSystemState,
  verifySafeSequence,
} from '../index'
import {
  CLASSIC_SAFE_SCENARIO,
  MULTI_RESOURCE_UNSAFE_SCENARIO,
  SINGLE_RESOURCE_UNSAFE_SCENARIO,
} from '../../data/examples'
import type { SystemInput } from '../../types/simulation'

describe("Banker's Algorithm — Core Engine", () => {
  it('computes Need and Safe Sequence for Classic Safe Example and verifies via replay', () => {
    const result = runSafetyAlgorithm(CLASSIC_SAFE_SCENARIO.input)

    expect(result.valid).toBe(true)
    expect(result.isSafe).toBe(true)
    expect(result.need).toEqual([
      [7, 4, 3],
      [1, 2, 2],
      [6, 0, 0],
      [0, 1, 1],
      [4, 3, 1],
    ])
    expect(result.safeSequence).toEqual([1, 3, 0, 2, 4])
    expect(result.safeSequenceNames).toEqual(['P1', 'P3', 'P0', 'P2', 'P4'])
    expect(result.finalWork).toEqual([10, 5, 7])
    expect(result.steps).toHaveLength(5)

    // Replay verification for returned sequence and alternative valid sequences
    const replay1 = verifySafeSequence(CLASSIC_SAFE_SCENARIO.input, result.safeSequence)
    expect(replay1.valid).toBe(true)
    expect(replay1.finalWork).toEqual([10, 5, 7])

    const replayTextbook = verifySafeSequence(CLASSIC_SAFE_SCENARIO.input, [1, 3, 4, 0, 2])
    expect(replayTextbook.valid).toBe(true)

    const replayAlt = verifySafeSequence(CLASSIC_SAFE_SCENARIO.input, [3, 1, 4, 0, 2])
    expect(replayAlt.valid).toBe(true)

    const replayInvalid = verifySafeSequence(CLASSIC_SAFE_SCENARIO.input, [0, 1, 2, 3, 4])
    expect(replayInvalid.valid).toBe(false)
    expect(replayInvalid.stepFailedAt).toBe(0)
  })

  it('detects single-resource and 3-resource UNSAFE examples without mislabeling as deadlock', () => {
    const singleRes = runSafetyAlgorithm(SINGLE_RESOURCE_UNSAFE_SCENARIO.input)
    expect(singleRes.valid).toBe(true)
    expect(singleRes.isSafe).toBe(false)
    expect(singleRes.unfinishedIndices).toEqual([0, 1])
    expect(singleRes.beginnerExplanation.toLowerCase()).toContain('not a deadlock yet')

    const multiRes = runSafetyAlgorithm(MULTI_RESOURCE_UNSAFE_SCENARIO.input)
    expect(multiRes.valid).toBe(true)
    expect(multiRes.isSafe).toBe(false)
    expect(multiRes.unfinishedIndices).toEqual([0, 1, 2, 3])
    expect(multiRes.steps).toHaveLength(1)
    expect(multiRes.steps[0].chosenProcessIndex).toBeNull()
  })

  it('handles zero resource values, multiple resource types, and zero processes', () => {
    const zeroValues: SystemInput = {
      processNames: ['P0', 'P1'],
      resourceNames: ['A', 'B', 'C', 'D'],
      allocation: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      max: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      available: [0, 0, 0, 0],
    }
    const zeroResult = runSafetyAlgorithm(zeroValues)
    expect(zeroResult.valid).toBe(true)
    expect(zeroResult.isSafe).toBe(true)
    expect(zeroResult.safeSequence).toEqual([0, 1])
    expect(zeroResult.finalWork).toEqual([0, 0, 0, 0])

    const zeroProcesses: SystemInput = {
      processNames: [],
      resourceNames: ['A', 'B'],
      allocation: [],
      max: [],
      available: [4, 2],
    }
    const emptyProcResult = runSafetyAlgorithm(zeroProcesses)
    expect(emptyProcResult.valid).toBe(true)
    expect(emptyProcResult.isSafe).toBe(true)
    expect(emptyProcResult.safeSequence).toEqual([])
    expect(emptyProcResult.finalWork).toEqual([4, 2])
  })

  it('rejects invalid dimensions, negative numbers, Allocation > Max, and insufficient Total', () => {
    const zeroResources: SystemInput = {
      processNames: ['P0'],
      resourceNames: [],
      allocation: [[]],
      max: [[]],
      available: [],
    }
    expect(validateSystemState(zeroResources).valid).toBe(false)

    const allocExceedsMax: SystemInput = {
      processNames: ['P0'],
      resourceNames: ['A'],
      allocation: [[3]],
      max: [[2]],
      available: [1],
    }
    const allocCheck = validateSystemState(allocExceedsMax)
    expect(allocCheck.valid).toBe(false)
    expect(allocCheck.issues.some((i) => i.message.includes('Allocation (3) > Maximum (2)'))).toBe(true)

    const negativeAvailable: SystemInput = {
      processNames: ['P0'],
      resourceNames: ['A'],
      allocation: [[1]],
      max: [[2]],
      available: [-1],
    }
    expect(validateSystemState(negativeAvailable).valid).toBe(false)

    const insufficientTotal: SystemInput = {
      processNames: ['P0', 'P1'],
      resourceNames: ['A', 'B'],
      allocation: [
        [2, 1],
        [1, 3],
      ],
      max: [
        [3, 2],
        [2, 4],
      ],
      available: [0, 0],
      total: [3, 3],
      supplyMode: 'total',
    }
    const totalCheck = validateSystemState(insufficientTotal)
    expect(totalCheck.valid).toBe(false)
    expect(totalCheck.issues.some((i) => i.field === 'total')).toBe(true)

    const derivedAvailable = calculateAvailableFromTotal([5, 6], [
      [2, 1],
      [1, 3],
    ])
    expect(derivedAvailable).toEqual([2, 2])
  })

  it('never mutates input matrices or vectors during safety check or step navigation', () => {
    const original = cloneSystemInput(CLASSIC_SAFE_SCENARIO.input)
    const snapshot = JSON.stringify(original)

    const result = runSafetyAlgorithm(original)
    expect(JSON.stringify(original)).toBe(snapshot)

    // Verify step navigation round-trip integrity
    expect(result.steps[0].workBefore).toEqual([3, 3, 2])
    expect(result.steps[0].workAfter).toEqual([5, 3, 2])
    expect(result.steps[4].workBefore).toEqual([10, 5, 5])
    expect(result.steps[4].workAfter).toEqual([10, 5, 7])
    expect(result.steps[0].finishBefore).toEqual([false, false, false, false, false])
    expect(result.steps[4].finishAfter).toEqual([true, true, true, true, true])
    expect(JSON.stringify(original)).toBe(snapshot)
  })

  it('handles resource requests: Stage 1 reject, Stage 2 reject, Stage 5 unsafe rollback, and safe grant', () => {
    const base = cloneSystemInput(CLASSIC_SAFE_SCENARIO.input)
    const baseSnapshot = JSON.stringify(base)

    // Stage 1 reject: P1 Need is [1, 2, 2], request [2, 0, 0] exceeds Need[1][0]
    const exceedNeed = evaluateResourceRequest(base, 1, [2, 0, 0])
    expect(exceedNeed.granted).toBe(false)
    expect(exceedNeed.rejectionStage).toBe(1)
    expect(exceedNeed.afterInput).toEqual(base)

    // Stage 2 reject: P0 Need is [7, 4, 3], Available is [3, 3, 2], request [4, 0, 0] exceeds Available
    const exceedAvail = evaluateResourceRequest(base, 0, [4, 0, 0])
    expect(exceedAvail.granted).toBe(false)
    expect(exceedAvail.rejectionStage).toBe(2)
    expect(exceedAvail.afterInput).toEqual(base)

    // Stage 5 unsafe rollback directly from Classic Safe:
    // P4 Need is [4, 3, 1], Available is [3, 3, 2]. Request [3, 3, 0] passes Need & Available,
    // leaving Available [0, 0, 2], which strands all processes -> UNSAFE -> rollback
    const unsafeDirect = evaluateResourceRequest(base, 4, [3, 3, 0])
    expect(unsafeDirect.granted).toBe(false)
    expect(unsafeDirect.rejectionStage).toBe(5)
    expect(unsafeDirect.tentativeSafety?.isSafe).toBe(false)
    expect(unsafeDirect.afterInput).toEqual(base)

    // Safe grant: P1 requests [1, 0, 2] -> Available becomes [2, 3, 0], Allocation[1]=[3, 0, 2], Need[1]=[0, 2, 0] -> SAFE
    const granted = evaluateResourceRequest(base, 1, [1, 0, 2])
    expect(granted.granted).toBe(true)
    expect(granted.rejectionStage).toBeNull()
    expect(granted.afterInput.available).toEqual([2, 3, 0])
    expect(granted.afterInput.allocation[1]).toEqual([3, 0, 2])
    expect(granted.tentativeNeed?.[1]).toEqual([0, 2, 0])
    expect(granted.tentativeSafety?.isSafe).toBe(true)
    // Original input remains unmutated
    expect(JSON.stringify(base)).toBe(baseSnapshot)

    // Stage 5 unsafe rollback: from granted state, P0 requesting [0, 2, 0] passes Need & Available,
    // leaving Available [2, 1, 0], which makes P1 Need [0, 2, 0] and P3 Need [0, 1, 1] fail -> UNSAFE -> rollback
    const unsafeAfterGrant = evaluateResourceRequest(granted.afterInput, 0, [0, 2, 0])
    expect(unsafeAfterGrant.granted).toBe(false)
    expect(unsafeAfterGrant.rejectionStage).toBe(5)
    expect(unsafeAfterGrant.tentativeSafety?.isSafe).toBe(false)
    expect(unsafeAfterGrant.afterInput).toEqual(granted.afterInput)
  })

  it('always generates valid scenarios in generateRandomScenario', () => {
    for (let k = 0; k < 15; k++) {
      const mode = k % 3 === 0 ? true : k % 3 === 1 ? false : undefined
      const generated = generateRandomScenario({
        processCount: 4,
        resourceCount: 3,
        guaranteeSafe: mode,
      })
      const validation = validateSystemState(generated.input)
      expect(validation.valid).toBe(true)
      expect(generated.safety.valid).toBe(true)
      if (mode !== undefined) {
        expect(generated.safety.isSafe).toBe(mode)
      }
      if (generated.safety.isSafe) {
        const replay = verifySafeSequence(generated.input, generated.safety.safeSequence)
        expect(replay.valid).toBe(true)
      }
    }
  })

  it('computes Need matrix accurately via helper', () => {
    expect(
      calculateNeed(
        [
          [1, 2],
          [0, 3],
        ],
        [
          [4, 5],
          [2, 3],
        ]
      )
    ).toEqual([
      [3, 3],
      [2, 0],
    ])
  })
})
