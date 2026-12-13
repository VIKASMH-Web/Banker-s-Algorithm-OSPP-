# BANKER'S ALGORITHM — The Safe State Simulator

> **Understand Resource Allocation. Visualize Safety. Master Operating Systems.**

An interactive 3D educational laboratory built to teach and simulate Edsger Dijkstra's Banker's Algorithm for operating system deadlock avoidance.

## Features

- **Landing & Interactive Hero 3D Scene**: Overview of deadlock avoidance, safe vs. unsafe states, and direct entry into simulation, learning, or a live 3D demo.
- **Interactive Learn Section**: Covers 12 core operating systems concepts with Beginner (plain-language bank analogy) and Advanced (formal vector/matrix notation) modes, an interactive Bank Vault Analogy lab, and live `Need` / `Available` formula calculators.
- **Full Matrix Simulator**: Add/remove processes and resource types dynamically, toggle between `Available` and `Total` supply inputs, validate constraints in real time, generate random valid scenarios, save custom presets to `localStorage`, and run `CHECK SAFE STATE`.
- **Step-by-Step Execution Panel**: Play, Pause, Resume, Next, Previous, Replay, Reset, and adjust playback speed (`0.5x`, `1x`, `2x`, `4x`) with non-mutating state snapshots and per-process eligibility explanations.
- **Immersive 3D Visualization**: React Three Fiber & Drei scene driven strictly by live simulation state, featuring `InstancedMesh` resource clusters with `xN` count badges, distinct shapes/colors per resource, process capsules, returning resource particles, shortage callouts, OrbitControls, click-to-inspect, and mobile / `prefers-reduced-motion` adaptation.
- **Safe Sequence Timeline**: Animated execution sequence view (`P1 -> P3 -> P0 -> P2 -> P4`) with step-by-step Work pool growth, plus detailed shortage diagnostics for unsafe states.
- **Resource Request Simulator**: 6-stage verification pipeline (`Request <= Need`, `Request <= Available`, tentative deep-copy allocation, vector updates, safety check, commit or rollback) with before/after comparison tables.
- **Quiz & Practice Arena**: Conceptual MCQs, Safe/Unsafe prediction, Next Eligible Process, Need Matrix calculation, replay-verified Safe Sequence builder (accepts any valid sequence), and Resource Request challenges.

## Tech Stack

- **React 19 + TypeScript (strict) + Vite**
- **Three.js + `@react-three/fiber` v9 + `@react-three/drei` v10**
- **Tailwind CSS v4 + Framer Motion + Lucide React**
- **Vitest** for pure algorithm unit testing

## Getting Started

```bash
npm install
npm run dev
```

## Available Scripts

- `npm run dev` — Start the Vite development server
- `npm run typecheck` — Run strict TypeScript typechecking (`tsc -b --noEmit`)
- `npm run lint` — Run `oxlint`
- `npm test` / `npx vitest run` — Run Vitest unit tests
- `npm run build` — Typecheck and build production bundle into `dist/`

## Architecture

- `src/algorithm/` — Pure, React-free TypeScript modules (`banker.ts`, `request.ts`, `generator.ts`) and Vitest unit tests (`__tests__/banker.test.ts`).
- `src/types/` — Strict TypeScript interfaces for simulation state, validation, steps, requests, and quizzes.
- `src/data/` — Verified textbook/unsafe presets, curriculum concepts, and resource theme definitions.
- `src/hooks/` — Shared `SimulationProvider` context and `useSimulation` hook managing matrices, playback, presets, and `prefers-reduced-motion`.
- `src/three/` — 3D WebGL components (`HeroScene.tsx`, `BankerScene.tsx`, `InstancedPoolCluster.tsx`).
- `src/components/` — Navigation shell, `MatrixEditor`, `StepExecutionPanel`, `BankAnalogyDemo`, and shared UI primitives.
- `src/pages/` — All 8 application pages (`Home`, `Learn`, `Simulator`, `3D Visualization`, `Safe Sequence`, `Resource Request`, `Practice`, `About`).

## Algorithm Summary

1. **Need Calculation**: `Need[i][j] = Max[i][j] - Allocation[i][j]`
2. **Available from Total**: `Available[j] = Total[j] - Σ Allocation[i][j]`
3. **Safety Check**:
   - Initialize `Work = copy(Available)` and `Finish[i] = false` for all `i`.
   - Find an unfinished process `Pi` where `Need[i][j] <= Work[j]` for every resource `j`.
   - Simulate completion: `Work = Work + Allocation[i]`, `Finish[i] = true`, append `Pi` to the safe sequence, and repeat.
   - If all `Finish[i]` are `true`, the state is **SAFE**. Otherwise it is **UNSAFE** (deadlock is possible, though not necessarily occurring yet).
4. **Resource Request**: Verify `Request <= Need[i]` and `Request <= Available`, tentatively allocate on a deep copy, run the Safety Check, and commit only if the tentative state is SAFE; otherwise roll back without modifying the system.
