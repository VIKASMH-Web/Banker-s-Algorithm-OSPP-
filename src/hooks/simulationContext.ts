import { createContext, useContext } from 'react'
import type {
  AppMode,
  PageId,
  PlaybackSpeed,
  PresetScenario,
  ResourceSupplyMode,
  SafetyResult,
  SystemInput,
  ValidationResult,
} from '../types/simulation'

export interface SimulationContextValue {
  currentPage: PageId
  navigate: (page: PageId) => void
  appMode: AppMode
  setAppMode: (mode: AppMode) => void
  input: SystemInput
  validation: ValidationResult
  safetyResult: SafetyResult
  hasChecked: boolean
  activePresetId: string
  customPresets: PresetScenario[]
  allPresets: PresetScenario[]
  currentStepIndex: number
  isPlaying: boolean
  playbackSpeed: PlaybackSpeed
  selectedProcessIndex: number | null
  setSelectedProcessIndex: (index: number | null) => void
  setPlaybackSpeed: (speed: PlaybackSpeed) => void
  setCurrentStepIndex: (index: number) => void
  startPlayback: () => void
  pausePlayback: () => void
  resumePlayback: () => void
  nextStep: () => void
  prevStep: () => void
  resetPlayback: () => void
  replayPlayback: () => void
  checkSafeState: () => SafetyResult
  updateCell: (matrix: 'allocation' | 'max', row: number, col: number, value: number) => void
  updateVectorCell: (vector: 'available' | 'total', col: number, value: number) => void
  setSupplyMode: (mode: ResourceSupplyMode) => void
  addProcess: () => void
  removeProcess: (index?: number) => void
  addResource: () => void
  removeResource: (index?: number) => void
  loadPreset: (presetId: string) => void
  loadRandomScenario: (guaranteeSafe?: boolean) => void
  resetToClassic: () => void
  saveCustomPreset: (name: string, description: string) => void
  deleteCustomPreset: (id: string) => void
  commitSystemInput: (nextInput: SystemInput) => void
  prefersReducedMotion: boolean
}

export const SimulationContext = createContext<SimulationContextValue | null>(null)

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext)
  if (!ctx) {
    throw new Error('useSimulation must be used inside SimulationProvider')
  }
  return ctx
}
