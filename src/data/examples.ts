import type { PresetScenario } from '../types/simulation'

export const CLASSIC_SAFE_SCENARIO: PresetScenario = {
  id: 'classic-safe',
  name: 'Classic Safe (Silberschatz 5x3)',
  category: 'safe',
  description:
    'The classic 5-process, 3-resource textbook example. A valid safe sequence exists starting with P1 or P3.',
  input: {
    processNames: ['P0', 'P1', 'P2', 'P3', 'P4'],
    resourceNames: ['A', 'B', 'C'],
    allocation: [
      [0, 1, 0],
      [2, 0, 0],
      [3, 0, 2],
      [2, 1, 1],
      [0, 0, 2],
    ],
    max: [
      [7, 5, 3],
      [3, 2, 2],
      [9, 0, 2],
      [2, 2, 2],
      [4, 3, 3],
    ],
    available: [3, 3, 2],
    total: [10, 5, 7],
    supplyMode: 'available',
  },
}

export const SINGLE_RESOURCE_UNSAFE_SCENARIO: PresetScenario = {
  id: 'single-unsafe',
  name: 'Single-Resource Unsafe (2x1)',
  category: 'unsafe',
  description:
    'Two processes each hold 2 units with Max 4, leaving only 1 unit available. Neither can reach 4, so the state is unsafe (though not yet deadlocked).',
  input: {
    processNames: ['P0', 'P1'],
    resourceNames: ['A'],
    allocation: [[2], [2]],
    max: [[4], [4]],
    available: [1],
    total: [5],
    supplyMode: 'available',
  },
}

export const MULTI_RESOURCE_UNSAFE_SCENARIO: PresetScenario = {
  id: 'multi-unsafe',
  name: '3-Resource Unsafe (4x3)',
  category: 'unsafe',
  description:
    'Four processes across 3 resource types where remaining Available [1, 1, 0] cannot satisfy any process Need vector.',
  input: {
    processNames: ['P0', 'P1', 'P2', 'P3'],
    resourceNames: ['A', 'B', 'C'],
    allocation: [
      [2, 1, 1],
      [1, 2, 1],
      [2, 0, 2],
      [0, 1, 1],
    ],
    max: [
      [5, 2, 3],
      [3, 4, 2],
      [4, 2, 4],
      [2, 2, 3],
    ],
    available: [1, 1, 0],
    total: [6, 5, 4],
    supplyMode: 'available',
  },
}

export const BUILTIN_PRESETS: PresetScenario[] = [
  CLASSIC_SAFE_SCENARIO,
  SINGLE_RESOURCE_UNSAFE_SCENARIO,
  MULTI_RESOURCE_UNSAFE_SCENARIO,
]
