import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'

function GooglyEye({ x, tilt, excite, side }) {
  const pupil = useRef()
  const vel = useRef(new THREE.Vector2())
  const pos = useRef(new THREE.Vector2())

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30)
    // Pupils roll around like real googly eyes (a little spring with lag)
    const target = new THREE.Vector2(tilt.current.x * 0.09, -tilt.current.y * 0.09)
    if (excite.current > 0.3) {
      target.set(Math.sin(performance.now() / 60 + side) * 0.1, Math.cos(performance.now() / 50) * 0.1)
    }
    const force = target.clone().sub(pos.current).multiplyScalar(40)
    vel.current.add(force.multiplyScalar(dt)).multiplyScalar(0.9)
    pos.current.add(vel.current.clone().multiplyScalar(dt * 6))
    if (pos.current.length() > 0.1) pos.current.setLength(0.1)
    pupil.current.position.set(pos.current.x, pos.current.y, 0.17)
  })

  return (
    <group position={[x, 0.35, 0.92]}>
      <mesh scale={[1, 1, 0.5]}>
        <sphereGeometry args={[0.24, 32, 32]} />
        <meshStandardMaterial color="white" roughness={0.2} />
      </mesh>
      <mesh ref={pupil}>
        <sphereGeometry args={[0.1, 24, 24]} />
        <meshStandardMaterial color="#111" roughness={0.1} />
      </mesh>
    </group>
  )
}

export default function Blob({ tilt, excite }) {
  const group = useRef()
  const mouth = useRef()
  const mat = useRef()
  const squish = useRef({ v: 0, s: 0 })

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30)
    const t = state.clock.elapsedTime
    const e = excite.current
    excite.current = Math.max(0, e - dt * 0.6) // calm down over time

    // Lean toward the tilt
    const g = group.current
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, tilt.current.x * 0.7 + e * Math.sin(t * 25) * 0.6, 0.1)
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, tilt.current.y * 0.4, 0.1)
    g.position.x = THREE.MathUtils.lerp(g.position.x, tilt.current.x * 0.6, 0.05)

    // Jelly squash & stretch (spring)
    const sq = squish.current
    const target = Math.sin(t * 2) * 0.03 + e * Math.sin(t * 18) * 0.25
    sq.v += (target - sq.s) * 120 * dt
    sq.v *= 0.88
    sq.s += sq.v * dt
    g.scale.set(1 + sq.s, 1 - sq.s, 1 + sq.s)
    g.position.y = Math.abs(Math.sin(t * (2 + e * 10))) * (0.1 + e * 0.6) - 0.2

    // Wobblier skin & bigger laughing mouth when excited
    mat.current.distort = 0.25 + e * 0.35
    mat.current.speed = 2 + e * 8
    const open = 0.35 + e * 0.9 + Math.abs(Math.sin(t * 20)) * e * 0.5
    mouth.current.scale.set(1, open, 1)
  })

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial ref={mat} color="#ff7eb6" roughness={0.25} metalness={0.05} distort={0.25} speed={2} />
      </mesh>
      <GooglyEye x={-0.32} tilt={tilt} excite={excite} side={0} />
      <GooglyEye x={0.32} tilt={tilt} excite={excite} side={2} />
      {/* blush */}
      <mesh position={[-0.6, -0.05, 0.75]} rotation={[0, -0.6, 0]}>
        <circleGeometry args={[0.13, 24]} />
        <meshBasicMaterial color="#ff4f8b" transparent opacity={0.6} />
      </mesh>
      <mesh position={[0.6, -0.05, 0.75]} rotation={[0, 0.6, 0]}>
        <circleGeometry args={[0.13, 24]} />
        <meshBasicMaterial color="#ff4f8b" transparent opacity={0.6} />
      </mesh>
      {/* laughing mouth */}
      <mesh ref={mouth} position={[0, -0.25, 0.97]} scale={[1, 0.35, 1]}>
        <circleGeometry args={[0.22, 32, Math.PI, Math.PI]} />
        <meshBasicMaterial color="#5a0b2a" side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
