import { useFrame } from '@react-three/fiber'
import { useMemo, type RefObject } from 'react'
import type { Object3D } from 'three'
import type { TimeLoop } from '../time-loop/TimeLoop'
import type { PuzzleRuntime } from './PuzzleRuntime'
import { emptyBands, updateEmptyPulse } from '../levels/emptyPulse'

export function EmptyPulse({
  scene,
  loop,
  runtime,
}: {
  scene: Object3D
  loop: TimeLoop
  runtime: RefObject<PuzzleRuntime | null>
}) {
  const bands = useMemo(() => emptyBands(scene), [scene])
  useFrame(() => updateEmptyPulse(bands, loop.elapsedSeconds, runtime.current))
  return null
}
