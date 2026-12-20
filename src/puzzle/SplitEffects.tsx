import { useFrame } from '@react-three/fiber'
import { useMemo, type RefObject } from 'react'
import type { Object3D } from 'three'
import type { TimeLoop } from '../time-loop/TimeLoop'
import type { PuzzleRuntime } from './PuzzleRuntime'
import { SplitSignalController } from './SplitSignalController'
import { splitChannels, updateSplitChannels } from '../levels/splitChannels'

export function SplitEffects({
  scene,
  loop,
  runtime,
}: {
  scene: Object3D
  loop: TimeLoop
  runtime: RefObject<PuzzleRuntime | null>
}) {
  const channels = useMemo(() => splitChannels(scene), [scene])
  useFrame(() => {
    const state = runtime.current
    updateSplitChannels(
      channels,
      loop.elapsedSeconds,
      state instanceof SplitSignalController ? state : null,
    )
  })
  return null
}
