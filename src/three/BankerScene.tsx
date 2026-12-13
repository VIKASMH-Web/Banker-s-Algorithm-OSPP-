import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { WebGLErrorBoundary } from '../components/common/WebGLErrorBoundary'
import { RESOURCE_COLORS } from '../data/theme'
import { useSimulation } from '../hooks/useSimulation'
import type { ProcessEvaluation } from '../types/simulation'
import { InstancedPoolCluster } from './InstancedPoolCluster'

interface ReturnParticleProps {
  from: [number, number, number]
  color: string
  reducedMotion: boolean
}

function ReturnToPoolParticles({ from, color, reducedMotion }: ReturnParticleProps) {
  const ref = useRef<THREE.Mesh>(null)
  const progressRef = useRef(0)

  useFrame((_, delta) => {
    if (!ref.current) return
    if (reducedMotion) {
      ref.current.position.set(from[0] * 0.5, from[1] * 0.5 + 0.3, from[2] * 0.5)
      return
    }
    progressRef.current = (progressRef.current + delta * 0.95) % 1
    const t = progressRef.current
    const arcY = Math.sin(t * Math.PI) * 0.85
    ref.current.position.set(
      THREE.MathUtils.lerp(from[0], 0, t),
      THREE.MathUtils.lerp(from[1], 0.15, t) + arcY,
      THREE.MathUtils.lerp(from[2], 0, t)
    )
    ref.current.rotation.x += delta * 3
    ref.current.rotation.y += delta * 2.5
  })

  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.14, 0]} />
      <meshStandardMaterial color={color} roughness={0.2} />
    </mesh>
  )
}

interface ProcessNode3DProps {
  index: number
  name: string
  position: [number, number, number]
  allocationRow: number[]
  needRow: number[]
  resourceNames: string[]
  isFinished: boolean
  isChosenNow: boolean
  isSelected: boolean
  evaluation?: ProcessEvaluation
  systemUnsafe: boolean
  onSelect: (index: number) => void
  reducedMotion: boolean
}

function ProcessNode3D({
  index,
  name,
  position,
  allocationRow,
  needRow,
  resourceNames,
  isFinished,
  isChosenNow,
  isSelected,
  evaluation,
  systemUnsafe,
  onSelect,
  reducedMotion,
}: ProcessNode3DProps) {
  const ringRef = useRef<THREE.Mesh>(null)
  const isBlocked = evaluation && !evaluation.alreadyFinished && !evaluation.eligible
  const totalNeed = needRow.reduce((a, b) => a + b, 0)
  const totalAlloc = allocationRow.reduce((a, b) => a + b, 0)

  const nodeColor = isChosenNow
    ? '#059669'
    : isFinished
      ? '#10b981'
      : evaluation?.eligible
        ? '#059669'
        : systemUnsafe || isBlocked
          ? '#d97706'
          : '#0284c7'

  const shortages =
    evaluation?.resourceChecks.filter((c) => !c.satisfied) ?? []

  useFrame((_, delta) => {
    if (reducedMotion || !ringRef.current) return
    ringRef.current.rotation.z += delta * (isChosenNow ? 1.8 : 0.45)
  })

  const lineColor = isChosenNow
    ? '#059669'
    : isFinished
      ? '#34d399'
      : isBlocked
        ? '#e11d48'
        : '#0284c7'

  return (
    <group>
      <Line
        points={[[0, 0, 0], position]}
        color={lineColor}
        lineWidth={isChosenNow ? 2.6 : isSelected ? 2 : 1.2}
        transparent
        opacity={isFinished && !isChosenNow ? 0.35 : 0.7}
      />

      {isChosenNow && totalAlloc > 0 && (
        <ReturnToPoolParticles
          from={position}
          color="#059669"
          reducedMotion={reducedMotion}
        />
      )}

      <group
        position={position}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(index)
        }}
      >
        <mesh scale={isChosenNow ? 1.18 : isSelected ? 1.12 : 1}>
          <capsuleGeometry args={[0.32, 0.48, 8, 20]} />
          <meshStandardMaterial
            color={nodeColor}
            roughness={0.28}
            metalness={0.3}
            transparent
            opacity={isFinished && !isChosenNow ? 0.55 : 0.96}
          />
        </mesh>

        {!isFinished && totalNeed > 0 && (
          <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.56 + Math.min(0.25, totalNeed * 0.02), 0.024, 12, 36]} />
            <meshBasicMaterial
              color={isBlocked ? '#e11d48' : '#0284c7'}
              transparent
              opacity={0.65}
            />
          </mesh>
        )}

        {!isFinished &&
          allocationRow.map((qty, j) => {
            if (qty <= 0) return null
            const theme = RESOURCE_COLORS[j % RESOURCE_COLORS.length]
            const offsetAngle = (j / Math.max(1, allocationRow.length)) * Math.PI * 2
            return (
              <mesh
                key={j}
                position={[
                  Math.cos(offsetAngle) * 0.54,
                  -0.18,
                  Math.sin(offsetAngle) * 0.54,
                ]}
              >
                <boxGeometry args={[0.13, 0.13, 0.13]} />
                <meshStandardMaterial color={theme.hex} roughness={0.25} />
              </mesh>
            )
          })}

        <Html position={[0, 0.88, 0]} center>
          <button
            type="button"
            onClick={() => onSelect(index)}
            className={`cursor-pointer rounded-lg border px-2 py-1 text-center font-mono text-xs whitespace-nowrap shadow-md backdrop-blur-md transition ${
              isChosenNow
                ? 'border-emerald-500 bg-emerald-50/95 text-emerald-950'
                : isFinished
                  ? 'border-emerald-300 bg-white/90 text-emerald-800'
                  : isBlocked
                    ? 'border-rose-400 bg-rose-50/95 text-rose-950'
                    : isSelected
                      ? 'border-sky-500 bg-sky-50/95 text-sky-950'
                      : 'border-slate-300 bg-white/95 text-slate-900'
            }`}
          >
            <div className="font-bold">
              {name}{' '}
              {isChosenNow
                ? '✓ RUNNING'
                : isFinished
                  ? '✓ DONE'
                  : evaluation?.eligible
                    ? '● READY'
                    : ''}
            </div>
            <div className="text-xs opacity-85">
              Alloc [{allocationRow.join(',')}] · Need [{needRow.join(',')}]
            </div>
            {shortages.length > 0 && !isFinished && (
              <div className="mt-0.5 text-xs font-semibold text-rose-700">
                Short:{' '}
                {shortages
                  .map((s) => `${resourceNames[s.resourceIndex] ?? s.resourceName}(-${s.shortage})`)
                  .join(' ')}
              </div>
            )}
          </button>
        </Html>
      </group>
    </group>
  )
}

function SafeSequencePath3D({
  positions,
  sequence,
  activeStepIndex,
}: {
  positions: [number, number, number][]
  sequence: number[]
  activeStepIndex: number
}) {
  if (sequence.length < 2) return null

  const pts = sequence
    .map((pIdx) => positions[pIdx])
    .filter((p): p is [number, number, number] => Boolean(p))
    .map((p) => [p[0], p[1] - 0.55, p[2]] as [number, number, number])

  if (pts.length < 2) return null

  const visibleSegments =
    activeStepIndex >= 0 ? pts.slice(0, Math.min(pts.length, activeStepIndex + 2)) : pts

  if (visibleSegments.length < 2) return null

  return (
    <Line
      points={visibleSegments}
      color="#059669"
      lineWidth={2.5}
      dashed
      dashScale={4}
      dashSize={0.35}
      gapSize={0.2}
      transparent
      opacity={0.85}
    />
  )
}

function BankerSceneContents() {
  const {
    input,
    validation,
    safetyResult,
    currentStepIndex,
    selectedProcessIndex,
    setSelectedProcessIndex,
    prefersReducedMotion,
  } = useSimulation()

  const activeStep =
    currentStepIndex >= 0 ? safetyResult.steps[currentStepIndex] ?? null : null

  const currentWork = activeStep
    ? activeStep.workAfter
    : validation.normalizedAvailable

  const currentFinish = activeStep
    ? activeStep.finishAfter
    : input.processNames.map(() => false)

  const n = input.processNames.length
  const radius = n <= 3 ? 2.75 : n <= 6 ? 3.45 : 4.15

  const processPositions = useMemo<[number, number, number][]>(() => {
    return input.processNames.map((_, i) => {
      const angle = (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2
      return [Math.cos(angle) * radius, 0.25, Math.sin(angle) * radius]
    })
  }, [input.processNames, n, radius])

  const showUnsafeMood =
    safetyResult.valid &&
    !safetyResult.isSafe &&
    (currentStepIndex === safetyResult.steps.length - 1 || currentStepIndex === -1)

  const envBg = !safetyResult.valid
    ? '#fef2f2'
    : showUnsafeMood
      ? '#fff1f2'
      : safetyResult.isSafe && currentStepIndex >= safetyResult.steps.length - 1 && safetyResult.steps.length > 0
        ? '#ecfdf5'
        : '#eef2f7'

  return (
    <>
      <color attach="background" args={[envBg]} />
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 8, 6]} intensity={1.3} color="#ffffff" />
      <pointLight
        position={[-5, 2, -5]}
        intensity={0.7}
        color={showUnsafeMood ? '#fda4af' : '#7dd3fc'}
      />

      <gridHelper
        args={[14, 24, showUnsafeMood ? '#fda4af' : '#94a3b8', '#cbd5e1']}
        position={[0, -0.95, 0]}
      />

      <group position={[0, 0.15, 0]}>
        <mesh position={[0, -0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.95, 1.25, 48]} />
          <meshBasicMaterial
            color={showUnsafeMood ? '#e11d48' : '#0284c7'}
            transparent
            opacity={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>

        {input.resourceNames.map((rName, j) => (
          <InstancedPoolCluster
            key={rName}
            resourceIndex={j}
            resourceName={rName}
            count={currentWork[j] ?? 0}
            totalResourcesCount={input.resourceNames.length}
            reducedMotion={prefersReducedMotion}
          />
        ))}

        <Html position={[0, 1.15, 0]} center>
          <div className="pointer-events-none rounded-lg border border-sky-300 bg-white/95 px-2.5 py-1 text-center font-mono text-xs whitespace-nowrap text-slate-900 shadow-md">
            <div className="font-bold text-sky-800">
              {activeStep ? 'WORK POOL' : 'AVAILABLE POOL'}
            </div>
            <div className="font-semibold">[{currentWork.join(', ')}]</div>
          </div>
        </Html>
      </group>

      {input.processNames.map((pName, i) => {
        const evalItem = activeStep?.evaluations[i]
        return (
          <ProcessNode3D
            key={pName}
            index={i}
            name={pName}
            position={processPositions[i] ?? [0, 0, 0]}
            allocationRow={input.allocation[i] ?? []}
            needRow={validation.need[i] ?? []}
            resourceNames={input.resourceNames}
            isFinished={currentFinish[i] ?? false}
            isChosenNow={activeStep?.chosenProcessIndex === i}
            isSelected={selectedProcessIndex === i}
            evaluation={evalItem}
            systemUnsafe={showUnsafeMood && !(currentFinish[i] ?? false)}
            onSelect={(idx) =>
              setSelectedProcessIndex(selectedProcessIndex === idx ? null : idx)
            }
            reducedMotion={prefersReducedMotion}
          />
        )
      })}

      {safetyResult.valid && safetyResult.isSafe && (
        <SafeSequencePath3D
          positions={processPositions}
          sequence={safetyResult.safeSequence}
          activeStepIndex={currentStepIndex}
        />
      )}

      <OrbitControls
        enablePan
        maxDistance={12}
        minDistance={3.2}
        maxPolarAngle={Math.PI / 2.05}
        minPolarAngle={0.2}
      />
    </>
  )
}

export function BankerScene({ heightClass = 'h-[420px] sm:h-[520px]' }: { heightClass?: string }) {
  const { input, safetyResult, selectedProcessIndex, setSelectedProcessIndex, validation } =
    useSimulation()
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  const selectedName =
    selectedProcessIndex !== null ? input.processNames[selectedProcessIndex] : null

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-lg shadow-slate-900/10 ${heightClass}`}
    >
      <WebGLErrorBoundary fallbackTitle="3D OS Laboratory Unavailable">
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 2]}
          camera={{ position: [0, 5.1, 8.6], fov: 44 }}
          onPointerMissed={() => setSelectedProcessIndex(null)}
        >
          <BankerSceneContents />
        </Canvas>
      </WebGLErrorBoundary>

      <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
        <span className="rounded-lg border border-slate-300 bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-700 backdrop-blur-md">
          Drag: Orbit · Scroll: Zoom · Click Node: Inspect
        </span>
        {safetyResult.valid && (
          <span
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold backdrop-blur-md ${
              safetyResult.isSafe
                ? 'border-emerald-300 bg-emerald-50/95 text-emerald-800'
                : 'border-rose-300 bg-rose-50/95 text-rose-800'
            }`}
          >
            {safetyResult.isSafe ? 'SAFE STATE' : 'UNSAFE STATE'}
          </span>
        )}
      </div>

      {selectedProcessIndex !== null && selectedName && (
        <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-300 bg-white/95 px-3.5 py-2.5 text-xs text-slate-800 shadow-lg backdrop-blur-md sm:left-auto sm:min-w-[300px]">
          <div>
            <div className="font-mono font-bold text-sky-800">
              Inspecting {selectedName}
            </div>
            <div className="mt-0.5 font-mono text-xs text-slate-700">
              Alloc: [{(input.allocation[selectedProcessIndex] ?? []).join(', ')}] · Max: [
              {(input.max[selectedProcessIndex] ?? []).join(', ')}] · Need: [
              {(validation.need[selectedProcessIndex] ?? []).join(', ')}]
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedProcessIndex(null)}
            className="rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}
