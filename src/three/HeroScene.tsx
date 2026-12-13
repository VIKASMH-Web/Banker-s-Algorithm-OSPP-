import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Html, Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { WebGLErrorBoundary } from '../components/common/WebGLErrorBoundary'
import { useSimulation } from '../hooks/useSimulation'

function HeroCore({ reducedMotion }: { reducedMotion: boolean }) {
  const coreRef = useRef<THREE.Group>(null)
  const ringRef = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (reducedMotion) return
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.35
      coreRef.current.rotation.x = Math.sin(Date.now() * 0.0007) * 0.15
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.25
    }
  })

  return (
    <group>
      <group ref={coreRef}>
        <mesh>
          <octahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial
            color="#0284c7"
            emissive="#0369a1"
            emissiveIntensity={0.25}
            roughness={0.22}
            metalness={0.45}
          />
        </mesh>
        <mesh scale={1.18}>
          <icosahedronGeometry args={[0.92, 0]} />
          <meshBasicMaterial color="#0284c7" wireframe transparent opacity={0.35} />
        </mesh>
      </group>

      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[2.35, 0.025, 16, 80]} />
        <meshBasicMaterial color="#0369a1" transparent opacity={0.35} />
      </mesh>

      <Html position={[0, -1.35, 0]} center>
        <div className="pointer-events-none rounded-lg border border-sky-300 bg-white/95 px-2.5 py-1 font-mono text-xs font-semibold tracking-wider whitespace-nowrap text-sky-900 shadow-md">
          AVAILABLE POOL
        </div>
      </Html>
    </group>
  )
}

function HeroOrbitNodes({ reducedMotion }: { reducedMotion: boolean }) {
  const { input, safetyResult } = useSimulation()

  const nodes = useMemo(() => {
    const count = Math.max(3, Math.min(5, input.processNames.length || 5))
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2
      const radius = 2.55
      const pos: [number, number, number] = [
        Math.cos(angle) * radius,
        Math.sin(angle * 2) * 0.45,
        Math.sin(angle) * radius,
      ]
      const isInSeq = safetyResult.safeSequence.includes(i)
      const color = safetyResult.isSafe
        ? isInSeq
          ? '#059669'
          : '#0284c7'
        : '#d97706'
      return {
        label: input.processNames[i] ?? `P${i}`,
        pos,
        color,
      }
    })
  }, [input.processNames, safetyResult.isSafe, safetyResult.safeSequence])

  return (
    <group>
      {nodes.map((node, i) => (
        <group key={node.label}>
          <Line
            points={[[0, 0, 0], node.pos]}
            color={node.color}
            lineWidth={1.4}
            transparent
            opacity={0.55}
          />
          <Float
            speed={reducedMotion ? 0 : 1.5 + i * 0.15}
            rotationIntensity={reducedMotion ? 0 : 0.25}
            floatIntensity={reducedMotion ? 0 : 0.45}
          >
            <group position={node.pos}>
              <mesh>
                <capsuleGeometry args={[0.24, 0.34, 8, 16]} />
                <meshStandardMaterial
                  color={node.color}
                  roughness={0.28}
                  metalness={0.35}
                />
              </mesh>
              <mesh position={[0.42, 0.25, 0]}>
                <boxGeometry args={[0.18, 0.18, 0.18]} />
                <meshStandardMaterial color="#2563eb" roughness={0.25} />
              </mesh>
              <Html position={[0, 0.56, 0]} center>
                <span className="pointer-events-none rounded-md border border-slate-300 bg-white/95 px-2 py-0.5 font-mono text-xs font-bold text-slate-900 shadow-sm">
                  {node.label}
                </span>
              </Html>
            </group>
          </Float>
        </group>
      ))}
    </group>
  )
}

export function HeroScene() {
  const { prefersReducedMotion } = useSimulation()
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  return (
    <div className="relative h-[340px] w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-lg shadow-slate-900/10 sm:h-[400px] lg:h-[440px]">
      <WebGLErrorBoundary fallbackTitle="3D Hero Preview Unavailable">
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 2]}
          camera={{ position: [0, 2.2, 6.2], fov: 45 }}
        >
          <color attach="background" args={['#eef2f7']} />
          <ambientLight intensity={0.95} />
          <directionalLight position={[5, 8, 5]} intensity={1.3} color="#ffffff" />
          <pointLight position={[-5, -3, -4]} intensity={0.8} color="#38bdf8" />

          <HeroCore reducedMotion={prefersReducedMotion} />
          <HeroOrbitNodes reducedMotion={prefersReducedMotion} />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={!prefersReducedMotion}
            autoRotateSpeed={0.6}
            maxPolarAngle={Math.PI / 1.8}
            minPolarAngle={Math.PI / 3.5}
          />
        </Canvas>
      </WebGLErrorBoundary>

      <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-xs text-slate-700 backdrop-blur-md">
        <span className="font-medium">Live 3D Resource Allocation Preview</span>
        <span className="font-mono font-semibold text-sky-700">Drag to orbit</span>
      </div>
    </div>
  )
}
