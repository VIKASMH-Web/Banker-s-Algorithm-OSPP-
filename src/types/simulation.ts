export type AppMode = 'beginner' | 'advanced'

export type PageId =
  | 'home'
  | 'learn'
  | 'simulator'
  | 'visualization'
  | 'sequence'
  | 'request'
  | 'practice'
  | 'about'

export type ResourceSupplyMode = 'available' | 'total'

export type PlaybackSpeed = 0.5 | 1 | 2 | 4

export interface SystemInput {
  processNames: string[]
  resourceNames: string[]
  allocation: number[][]
  max: number[][]
  available: number[]
  total?: number[]
  supplyMode?: ResourceSupplyMode
}

export interface ValidationIssue {
  field: 'dimensions' | 'allocation' | 'max' | 'available' | 'total'
  row?: number
  col?: number
  message: string
}

export interface ValidationResult {
  valid: boolean
  issues: ValidationIssue[]
  normalizedAvailable: number[]
  normalizedTotal: number[]
  need: number[][]
}

export interface ResourceCheckDetail {
  resourceIndex: number
  resourceName: string
  need: number
  work: number
  satisfied: boolean
  shortage: number
}

export interface ProcessEvaluation {
  processIndex: number
  processName: string
  alreadyFinished: boolean
  eligible: boolean
  resourceChecks: ResourceCheckDetail[]
  beginnerReason: string
  advancedReason: string
}

export interface SafetyStep {
  stepIndex: number
  chosenProcessIndex: number | null
  chosenProcessName: string | null
  workBefore: number[]
  workAfter: number[]
  finishBefore: boolean[]
  finishAfter: boolean[]
  eligibleProcessIndices: number[]
  evaluations: ProcessEvaluation[]
  beginnerSummary: string
  advancedSummary: string
}

export interface SafetyResult {
  valid: boolean
  validation: ValidationResult
  isSafe: boolean
  safeSequence: number[]
  safeSequenceNames: string[]
  finalWork: number[]
  need: number[][]
  steps: SafetyStep[]
  unfinishedIndices: number[]
  unfinishedNames: string[]
  headline: string
  beginnerExplanation: string
  advancedExplanation: string
  noteOnAlternatives: string
}

export type RequestStageStatus = 'pending' | 'passed' | 'failed' | 'skipped'

export interface RequestStage {
  stageNumber: 1 | 2 | 3 | 4 | 5 | 6
  title: string
  status: RequestStageStatus
  beginnerDetail: string
  advancedDetail: string
}

export interface ResourceRequestResult {
  validInput: boolean
  granted: boolean
  rejectionStage: 1 | 2 | 5 | null
  processIndex: number
  processName: string
  request: number[]
  beforeInput: SystemInput
  beforeNeed: number[][]
  tentativeInput: SystemInput | null
  tentativeNeed: number[][] | null
  afterInput: SystemInput
  tentativeSafety: SafetyResult | null
  stages: RequestStage[]
  summaryBeginner: string
  summaryAdvanced: string
}

export interface PresetScenario {
  id: string
  name: string
  category: 'safe' | 'unsafe' | 'custom'
  description: string
  input: SystemInput
}

export type QuizQuestionType =
  | 'mcq'
  | 'predict-safety'
  | 'next-eligible'
  | 'calculate-need'
  | 'build-sequence'
  | 'resource-request'

export interface QuizChallenge {
  id: string
  type: QuizQuestionType
  title: string
  promptBeginner: string
  promptAdvanced: string
  scenario?: SystemInput
  requestProcessIndex?: number
  requestVector?: number[]
  options?: string[]
  correctOptionIndex?: number
  expectedNeed?: number[][]
  explanationBeginner: string
  explanationAdvanced: string
}
