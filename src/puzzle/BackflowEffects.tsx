import { useFrame } from '@react-three/fiber'
import { useMemo, type RefObject } from 'react'
import type { Object3D } from 'three'
import type { TimeLoop } from '../time-loop/TimeLoop'
import type { PuzzleRuntime } from './PuzzleRuntime'
import { backflowParts, updateBackflow } from '../levels/backflow'

export function BackflowEffects({
  scene,
  loop,
  runtime,
}: {
  scene: Object3D
  loop: TimeLoop
  runtime: RefObject<PuzzleRuntime | null>
}) {
  const parts = useMemo(() => backflowParts(scene), [scene])
  useFrame(() => updateBackflow(parts, loop.elapsedSeconds, runtime.current))
  return null
}
