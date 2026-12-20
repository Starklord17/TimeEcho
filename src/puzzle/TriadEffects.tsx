import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import { type Group, type Object3D, type Mesh, MeshBasicMaterial } from 'three'
import type { TimeLoop } from '../time-loop/TimeLoop'
import type { PuzzleRuntime } from './PuzzleRuntime'
import { CONVERGENCE_PLATES } from '../levels/convergenceLayout'
import {
  displayY,
  displayZ,
  stationColor,
  followPanel,
  triadParts,
  updateTriad,
} from '../levels/triad'

// Physical order on the wall is west, centre, east. Sensor order is west, east, centre.
const glyphs = [
  [-0.39, 0, 3],
  [0.39, 1, 32],
  [0, 2, 4],
] as const
function Readout({
  index,
  runtime,
}: {
  index: number
  runtime: RefObject<PuzzleRuntime | null>
}) {
  const group = useRef<Group>(null)
  const bar = useRef<Mesh>(null)
  const icons = useRef<(Mesh | null)[]>([])
  useFrame(() => {
    const state = runtime.current
    if (group.current) followPanel(group.current, index, state?.doorLift ?? 0)
    if (bar.current) {
      const q = state?.charge ?? 0
      bar.current.visible = q > 0
      bar.current.scale.x = Math.max(q, 0.001)
      bar.current.position.x = (q - 1) * 0.59
    }
    icons.current.forEach((icon, i) => {
      if (!(icon?.material instanceof MeshBasicMaterial)) return
      const p = state?.plates?.[i]
      icon.material.color
        .set(stationColor(state, i))
        .multiplyScalar(p?.player || p?.echo ? 1 : 0.36)
      icon.scale.setScalar(p?.player || p?.echo ? 1.14 : 1)
    })
  })
  return (
    <group
      ref={group}
      position={[CONVERGENCE_PLATES[index].x, displayY, displayZ + 0.025]}
    >
      {glyphs.map(([x, i, sides]) => (
        <mesh
          key={i}
          ref={(el) => {
            icons.current[i] = el
          }}
          position={[x, 0.07, 0]}
          rotation={[0, 0, i === 0 ? Math.PI / 2 : 0]}
        >
          <ringGeometry args={[0.105, 0.151, sides]} />
          <meshBasicMaterial />
        </mesh>
      ))}
      <mesh position={[0, -0.32, 0]}>
        <boxGeometry args={[1.22, 0.11, 0.012]} />
        <meshBasicMaterial color="#162537" />
      </mesh>
      <mesh ref={bar} position={[0, -0.32, 0.013]}>
        <boxGeometry args={[1.18, 0.06, 0.01]} />
        <meshBasicMaterial color="#a3ffed" />
      </mesh>
    </group>
  )
}
export function TriadEffects({
  scene,
  loop,
  runtime,
}: {
  scene: Object3D
  loop: TimeLoop
  runtime: RefObject<PuzzleRuntime | null>
}) {
  const parts = useMemo(() => triadParts(scene), [scene])
  useFrame(() => updateTriad(parts, loop.elapsedSeconds, runtime.current))
  return (
    <>
      {CONVERGENCE_PLATES.map((p, i) => (
        <Readout key={p.x} index={i} runtime={runtime} />
      ))}
    </>
  )
}
