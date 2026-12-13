import { useLayoutEffect, useMemo, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RESOURCE_COLORS } from '../data/theme'

const MAX_INSTANCES_PER_RESOURCE = 12

interface ResourceClusterProps {
  resourceIndex: number
  resourceName: string
  count: number
  totalResourcesCount: number
  reducedMotion: boolean
}

function createGeometryForShape(shape: string): THREE.BufferGeometry {
  switch (shape) {
    case 'octahedron':
      return new THREE.OctahedronGeometry(0.11, 0)
    case 'prism':
      return new THREE.ConeGeometry(0.1, 0.19, 3)
    case 'dodecahedron':
      return new THREE.DodecahedronGeometry(0.1, 0)
    case 'cylinder':
      return new THREE.CylinderGeometry(0.08, 0.08, 0.18, 8)
    case 'torus':
      return new THREE.TorusGeometry(0.08, 0.032, 8, 16)
    default:
      return new THREE.BoxGeometry(0.16, 0.16, 0.16)
  }
}

export function InstancedPoolCluster({
  resourceIndex,
  resourceName,
  count,
  totalResourcesCount,
  reducedMotion,
}: ResourceClusterProps) {
  const theme = RESOURCE_COLORS[resourceIndex % RESOURCE_COLORS.length]
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const groupRef = useRef<THREE.Group>(null)

  const geometry = useMemo(() => createGeometryForShape(theme.shape), [theme.shape])
  const visibleCount = Math.max(0, Math.min(count, MAX_INSTANCES_PER_RESOURCE))

  const angle = (resourceIndex / Math.max(1, totalResourcesCount)) * Math.PI * 2
  const clusterRadius = totalResourcesCount === 1 ? 0 : 1.05
  const clusterPos: [number, number, number] = [
    Math.cos(angle) * clusterRadius,
    0,
    Math.sin(angle) * clusterRadius,
  ]

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < MAX_INSTANCES_PER_RESOURCE; i++) {
      if (i < visibleCount) {
        const col = i % 3
        const row = Math.floor(i / 3) % 2
        const layer = Math.floor(i / 6)
        dummy.position.set(
          (col - 1) * 0.22,
          layer * 0.24 - 0.08,
          (row - 0.5) * 0.22
        )
        dummy.scale.setScalar(1)
      } else {
        dummy.position.set(0, -100, 0)
        dummy.scale.setScalar(0.0001)
      }
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [visibleCount])

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return
    groupRef.current.rotation.y += delta * 0.28
  })

  return (
    <group position={clusterPos}>
      <group ref={groupRef}>
        <instancedMesh
          ref={meshRef}
          args={[geometry, undefined, MAX_INSTANCES_PER_RESOURCE]}
          castShadow={false}
        >
          <meshStandardMaterial
            color={theme.hex}
            roughness={0.28}
            metalness={0.35}
          />
        </instancedMesh>
      </group>

      <Html
        position={[Math.cos(angle) * 0.25, -0.48, Math.sin(angle) * 0.25]}
        center
      >
        <div
          className="pointer-events-none flex items-center gap-1 rounded-md border bg-white/95 px-2 py-0.5 font-mono text-xs font-bold whitespace-nowrap shadow-sm"
          style={{ borderColor: theme.hex, color: '#0f172a' }}
        >
          <span style={{ color: theme.hex }}>{resourceName}</span>
          <span>×{count}</span>
        </div>
      </Html>
    </group>
  )
}
