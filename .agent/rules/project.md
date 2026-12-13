# Project Rules — Banker's Algorithm: The Safe State Simulator

## 1. Technology Stack & Architecture Conventions
- **Framework & Language**: React 19, TypeScript (`"strict": true`), Vite.
- **3D & UI**: Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`), Framer Motion, Tailwind CSS, Lucide React.
- **Testing**: Vitest (`npx vitest run`).
- **State**: Local state only (no backend); custom user presets may persist in `localStorage`.
- **Integrity**: No fake outputs, no hardcoded safe sequences. Every safety check, sequence, request outcome, 3D scene state, and quiz answer must come from the real algorithm engine.
- **Modular Directory Structure**:
  - `src/algorithm`: Pure TypeScript safety, request, validation, and generator logic (zero React imports).
  - `src/types`: Shared strict TypeScript types and interfaces.
  - `src/data`: Verified example datasets, curriculum content, and quiz question templates.
  - `src/hooks`: Shared simulation state context and custom hooks.
  - `src/three`: React Three Fiber / Drei 3D scene components driven strictly by real simulation state.
  - `src/components`: Reusable UI, MatrixEditor, StepExecutionPanel, layout, and learning widgets.
  - `src/pages`: All 8 application pages (`Home`, `Learn`, `Simulator`, `3D Visualization`, `Safe Sequence`, `Resource Request`, `Practice`, `About`).

## 2. Algorithm Correctness Rules (Section 6)
- Keep all Banker's Algorithm and Resource Request logic in `src/algorithm` as pure, independently testable TypeScript functions with NO React imports.
- **Safety Algorithm Logic**:
  1. `Work = copy of Available`. `Finish[i] = false` for all `i`.
  2. Find unfinished `Pi` where `Need[i][j] <= Work[j]` for EVERY resource `j`.
  3. If found: `Work = Work + Allocation[i]`; `Finish[i] = true`; append `Pi` to sequence; repeat.
  4. All `Finish` true -> `SAFE`. No eligible process while some unfinished -> `UNSAFE`.
- **Mandatory Invariants**:
  - Compare EVERY resource type `j` when checking eligibility.
  - Update `Work` with `Allocation[i]`, NEVER with `Need[i]` or `Max[i]`.
  - NEVER mutate input matrices or vectors (deep copy before any simulation or request trial).
  - Handle zeros, zero processes (`0` rows), and invalid dimensions cleanly without crashing.
  - Do NOT call an unsafe state a deadlock: explain clearly that an unsafe state means deadlock is *possible*, not that it has already happened.
  - If multiple safe sequences exist, return a valid one and never claim it is the only safe sequence.
  - Every step record must include `workBefore`, `workAfter`, `finishSnapshot`, `eligibleProcesses`, `chosenProcess`, and per-resource explanations of why each unfinished process can or cannot run.
