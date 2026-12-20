import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import type { InstancedMesh } from 'three'
import {
  displays,
  illuminateDisplay,
  makeDisplay,
  type DisplayLevel,
} from '../levels/victoryDisplay'
import type { TimeLoop } from '../time-loop/TimeLoop'
import type { PuzzleRuntime } from './PuzzleRuntime'

export function VictoryDisplay({
  level,
  runtime,
  loop,
}: {
  level: DisplayLevel
  runtime: RefObject<PuzzleRuntime | null>
  loop: TimeLoop
}) {
  const ref = useRef<InstancedMesh>(null)
  const { matrices, baseColors, phases } = useMemo(
    () => makeDisplay(level),
    [level],
  )
  useLayoutEffect(() => {
    const mesh = ref.current!
    matrices.forEach((matrix, i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, baseColors[i])
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [matrices, baseColors])
  useFrame(({ camera }) => {
    const mesh = ref.current
    if (!mesh) return
    // The first door can close behind the player.
    mesh.visible =
      (runtime.current?.doorLift ?? 0) > 0 ||
      camera.position.z < displays[level].door.z
    if (mesh.visible) illuminateDisplay(mesh, phases, loop.elapsedSeconds)
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, matrices.length]}>
      <boxGeometry />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}
