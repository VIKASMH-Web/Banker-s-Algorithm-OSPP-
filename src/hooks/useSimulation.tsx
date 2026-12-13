import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  calculateAllocatedSums,
  cloneSystemInput,
  generateRandomScenario,
  runSafetyAlgorithm,
  validateSystemState,
} from '../algorithm'
import { BUILTIN_PRESETS, CLASSIC_SAFE_SCENARIO } from '../data/examples'
import type {
  AppMode,
  PageId,
  PlaybackSpeed,
  PresetScenario,
  ResourceSupplyMode,
  SafetyResult,
  SystemInput,
} from '../types/simulation'
import { SimulationContext, type SimulationContextValue } from './simulationContext'

const CUSTOM_PRESETS_KEY = 'bankers_sim_custom_presets_v1'
const RESOURCE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

function getPageFromHash(): PageId {
  const hash = window.location.hash.replace('#', '').trim() as PageId
  const validPages: PageId[] = [
    'home',
    'learn',
    'simulator',
    'visualization',
    'sequence',
    'request',
    'practice',
    'about',
  ]
  return validPages.includes(hash) ? hash : 'home'
}

function loadStoredCustomPresets(): PresetScenario[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_PRESETS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as PresetScenario[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function SimulationProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPage] = useState<PageId>(() => getPageFromHash())
  const [appMode, setAppMode] = useState<AppMode>('beginner')
  const [input, setInput] = useState<SystemInput>(() => cloneSystemInput(CLASSIC_SAFE_SCENARIO.input))
  const [activePresetId, setActivePresetId] = useState<string>(CLASSIC_SAFE_SCENARIO.id)
  const [customPresets, setCustomPresets] = useState<PresetScenario[]>(() => loadStoredCustomPresets())

  const [safetyResult, setSafetyResult] = useState<SafetyResult>(() =>
    runSafetyAlgorithm(CLASSIC_SAFE_SCENARIO.input)
  )
  const [hasChecked, setHasChecked] = useState<boolean>(true)

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1)
  const [selectedProcessIndex, setSelectedProcessIndex] = useState<number | null>(null)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onHashChange = () => setCurrentPage(getPageFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = useCallback((page: PageId) => {
    setCurrentPage(page)
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const validation = useMemo(() => validateSystemState(input), [input])

  const allPresets = useMemo(() => [...BUILTIN_PRESETS, ...customPresets], [customPresets])

  const markDirtyAndSetInput = useCallback((updater: (prev: SystemInput) => SystemInput) => {
    setInput((prev) => {
      const next = updater(cloneSystemInput(prev))
      return next
    })
    setActivePresetId('custom')
    setHasChecked(false)
    setIsPlaying(false)
    setCurrentStepIndex(-1)
  }, [])

  const checkSafeState = useCallback(() => {
    const res = runSafetyAlgorithm(input)
    setSafetyResult(res)
    setHasChecked(true)
    setIsPlaying(false)
    setCurrentStepIndex(-1)
    return res
  }, [input])

  const updateCell = useCallback(
    (matrix: 'allocation' | 'max', row: number, col: number, value: number) => {
      const safeVal = Number.isNaN(value) ? 0 : Math.trunc(value)
      markDirtyAndSetInput((next) => {
        if (next[matrix][row]) {
          next[matrix][row][col] = safeVal
        }
        return next
      })
    },
    [markDirtyAndSetInput]
  )

  const updateVectorCell = useCallback(
    (vector: 'available' | 'total', col: number, value: number) => {
      const safeVal = Number.isNaN(value) ? 0 : Math.trunc(value)
      markDirtyAndSetInput((next) => {
        if (vector === 'available') {
          next.available[col] = safeVal
        } else {
          const currentTotal = next.total ? [...next.total] : [...next.available]
          currentTotal[col] = safeVal
          next.total = currentTotal
        }
        return next
      })
    },
    [markDirtyAndSetInput]
  )

  const setSupplyMode = useCallback(
    (mode: ResourceSupplyMode) => {
      markDirtyAndSetInput((next) => {
        const currentValid = validateSystemState(next)
        if (mode === 'total') {
          const sums = calculateAllocatedSums(next.allocation, next.resourceNames.length)
          next.total =
            currentValid.normalizedTotal.length === next.resourceNames.length
              ? currentValid.normalizedTotal
              : next.available.map((a, j) => a + sums[j])
        } else if (currentValid.normalizedAvailable.length === next.resourceNames.length) {
          next.available = currentValid.normalizedAvailable
        }
        next.supplyMode = mode
        return next
      })
    },
    [markDirtyAndSetInput]
  )

  const addProcess = useCallback(() => {
    markDirtyAndSetInput((next) => {
      if (next.processNames.length >= 10) return next
      const nextIndex = next.processNames.length
      const m = next.resourceNames.length
      next.processNames.push(`P${nextIndex}`)
      next.allocation.push(Array.from({ length: m }, () => 0))
      next.max.push(Array.from({ length: m }, () => 1))
      return next
    })
  }, [markDirtyAndSetInput])

  const removeProcess = useCallback(
    (index?: number) => {
      markDirtyAndSetInput((next) => {
        if (next.processNames.length <= 0) return next
        const removeIdx = index ?? next.processNames.length - 1
        next.processNames.splice(removeIdx, 1)
        next.allocation.splice(removeIdx, 1)
        next.max.splice(removeIdx, 1)
        // Re-index default P0..Pn names cleanly when removing last or middle
        next.processNames = next.processNames.map((_, idx) => `P${idx}`)
        return next
      })
      setSelectedProcessIndex(null)
    },
    [markDirtyAndSetInput]
  )

  const addResource = useCallback(() => {
    markDirtyAndSetInput((next) => {
      if (next.resourceNames.length >= 8) return next
      const nextIdx = next.resourceNames.length
      const label = RESOURCE_LETTERS[nextIdx] ?? `R${nextIdx}`
      next.resourceNames.push(label)
      next.allocation = next.allocation.map((row) => [...row, 0])
      next.max = next.max.map((row) => [...row, 1])
      next.available.push(2)
      if (next.total) {
        next.total.push(2)
      }
      return next
    })
  }, [markDirtyAndSetInput])

  const removeResource = useCallback(
    (index?: number) => {
      markDirtyAndSetInput((next) => {
        if (next.resourceNames.length <= 1) return next
        const removeIdx = index ?? next.resourceNames.length - 1
        next.resourceNames.splice(removeIdx, 1)
        next.allocation = next.allocation.map((row) => row.filter((_, j) => j !== removeIdx))
        next.max = next.max.map((row) => row.filter((_, j) => j !== removeIdx))
        next.available = next.available.filter((_, j) => j !== removeIdx)
        if (next.total) {
          next.total = next.total.filter((_, j) => j !== removeIdx)
        }
        next.resourceNames = next.resourceNames.map((_, j) => RESOURCE_LETTERS[j] ?? `R${j}`)
        return next
      })
    },
    [markDirtyAndSetInput]
  )

  const commitSystemInput = useCallback((nextInput: SystemInput) => {
    const cloned = cloneSystemInput(nextInput)
    setInput(cloned)
    const computed = runSafetyAlgorithm(cloned)
    setSafetyResult(computed)
    setHasChecked(true)
    setIsPlaying(false)
    setCurrentStepIndex(-1)
    setSelectedProcessIndex(null)
  }, [])

  const loadPreset = useCallback(
    (presetId: string) => {
      const found = [...BUILTIN_PRESETS, ...customPresets].find((p) => p.id === presetId)
      if (!found) return
      setActivePresetId(found.id)
      commitSystemInput(found.input)
    },
    [customPresets, commitSystemInput]
  )

  const loadRandomScenario = useCallback(
    (guaranteeSafe?: boolean) => {
      const generated = generateRandomScenario({
        processCount: input.processNames.length >= 2 && input.processNames.length <= 6 ? input.processNames.length : 4,
        resourceCount: input.resourceNames.length >= 1 && input.resourceNames.length <= 5 ? input.resourceNames.length : 3,
        guaranteeSafe,
      })
      setActivePresetId('random')
      commitSystemInput(generated.input)
    },
    [commitSystemInput, input.processNames.length, input.resourceNames.length]
  )

  const resetToClassic = useCallback(() => {
    setActivePresetId(CLASSIC_SAFE_SCENARIO.id)
    commitSystemInput(CLASSIC_SAFE_SCENARIO.input)
  }, [commitSystemInput])

  const saveCustomPreset = useCallback(
    (name: string, description: string) => {
      const trimmed = name.trim() || `Custom Preset ${customPresets.length + 1}`
      const res = runSafetyAlgorithm(input)
      const newPreset: PresetScenario = {
        id: `custom-${Date.now()}`,
        name: trimmed,
        category: res.valid && res.isSafe ? 'safe' : 'unsafe',
        description: description.trim() || 'User-created custom matrix configuration.',
        input: cloneSystemInput(input),
      }
      const nextList = [newPreset, ...customPresets].slice(0, 12)
      setCustomPresets(nextList)
      setActivePresetId(newPreset.id)
      try {
        window.localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(nextList))
      } catch {
        // Ignore storage quota errors
      }
    },
    [customPresets, input]
  )

  const deleteCustomPreset = useCallback(
    (id: string) => {
      const nextList = customPresets.filter((p) => p.id !== id)
      setCustomPresets(nextList)
      try {
        window.localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(nextList))
      } catch {
        // Ignore storage errors
      }
    },
    [customPresets]
  )

  // Step Playback Controls
  const totalSteps = safetyResult.steps.length

  const startPlayback = useCallback(() => {
    const res = hasChecked ? safetyResult : checkSafeState()
    if (!res.valid || res.steps.length === 0) return
    setCurrentStepIndex(0)
    setIsPlaying(true)
  }, [checkSafeState, hasChecked, safetyResult])

  const pausePlayback = useCallback(() => {
    setIsPlaying(false)
  }, [])

  const resumePlayback = useCallback(() => {
    if (!safetyResult.valid || totalSteps === 0) return
    if (currentStepIndex >= totalSteps - 1) {
      setCurrentStepIndex(0)
    } else if (currentStepIndex < 0) {
      setCurrentStepIndex(0)
    }
    setIsPlaying(true)
  }, [currentStepIndex, safetyResult.valid, totalSteps])

  const nextStep = useCallback(() => {
    setIsPlaying(false)
    setCurrentStepIndex((prev) => {
      if (totalSteps === 0) return -1
      return Math.min(totalSteps - 1, prev + 1)
    })
  }, [totalSteps])

  const prevStep = useCallback(() => {
    setIsPlaying(false)
    setCurrentStepIndex((prev) => Math.max(-1, prev - 1))
  }, [])

  const resetPlayback = useCallback(() => {
    setIsPlaying(false)
    setCurrentStepIndex(-1)
  }, [])

  const replayPlayback = useCallback(() => {
    if (!safetyResult.valid || totalSteps === 0) return
    setCurrentStepIndex(0)
    setIsPlaying(true)
  }, [safetyResult.valid, totalSteps])

  useEffect(() => {
    if (!isPlaying || totalSteps === 0) return
    const intervalMs = Math.round(1800 / playbackSpeed)
    const timer = window.setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [isPlaying, playbackSpeed, totalSteps])

  const value: SimulationContextValue = {
    currentPage,
    navigate,
    appMode,
    setAppMode,
    input,
    validation,
    safetyResult,
    hasChecked,
    activePresetId,
    customPresets,
    allPresets,
    currentStepIndex,
    isPlaying,
    playbackSpeed,
    selectedProcessIndex,
    setSelectedProcessIndex,
    setPlaybackSpeed,
    setCurrentStepIndex,
    startPlayback,
    pausePlayback,
    resumePlayback,
    nextStep,
    prevStep,
    resetPlayback,
    replayPlayback,
    checkSafeState,
    updateCell,
    updateVectorCell,
    setSupplyMode,
    addProcess,
    removeProcess,
    addResource,
    removeResource,
    loadPreset,
    loadRandomScenario,
    resetToClassic,
    saveCustomPreset,
    deleteCustomPreset,
    commitSystemInput,
    prefersReducedMotion,
  }

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>
}
