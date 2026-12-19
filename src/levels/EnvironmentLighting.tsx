import { Color } from 'three'
import type { RefObject } from 'react'
import type { PuzzleRuntime } from '../puzzle/PuzzleRuntime'
import { RelayController } from '../puzzle/RelayController'
import { duskProgress } from '../puzzle/duskMotion'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { PointLight } from 'three'
import layout from '../../assets/blender/environment-layout.json'
import type { LevelId } from './levelMetadata'
import type { TimeLoop } from '../time-loop/TimeLoop'

function splitLight([x, , z]: number[]) {
  if (z < -6) return '#ffdaaa'
  return x < 0 ? '#91eafe' : x > 0 ? '#c5acff' : '#e2f5ff'
}

const clear = /* @__PURE__ */ new Color('#89ffcb')
export function EnvironmentLighting({
  levelId,
  loop,
  duskRuntime,
}: {
  levelId: LevelId
  loop: TimeLoop
  duskRuntime?: RefObject<PuzzleRuntime | null>
}) {
  const lights = useRef<(PointLight | null)[]>([])
  const fixtures = layout.levels.find((level) => level.id === levelId)!.fixtures
  useFrame(() => {
    // Simulation time freezes on pause and resets with the cycle, unlike wall time.
    const pulse = 1 + 0.025 * Math.sin((loop.elapsedSeconds * Math.PI) / 3)
    const runtime = duskRuntime?.current
    const progress =
      runtime instanceof RelayController ? duskProgress(runtime) : null
    lights.current.forEach((light, index) => {
      if (!light) return
      light.intensity = fixtures[index].watts * 0.075 * pulse
      if (progress) {
        const front = fixtures[index].position[2] > 0
        const q = front ? progress.a : progress.b
        light.intensity *= 1 + 0.35 * q + 0.2 * progress.lift
        light.color
          .set(front ? '#8de5f1' : '#ffcc94')
          .lerp(clear, progress.lift * 0.7)
      }
    })
  })
  return (
    <>
      <hemisphereLight
        args={[
          '#c5d8e2',
          '#263239',
          levelId === 'relay'
            ? 2.4
            : levelId === 'empty-room' || levelId === 'split-signal'
              ? 1.85
              : 1.25,
        ]}
      />
      {fixtures.map((fixture, index) => (
        <pointLight
          key={fixture.id}
          ref={(light) => {
            lights.current[index] = light
          }}
          position={[
            fixture.position[0],
            3.35,
            levelId === 'empty-room' && fixture.position[2] === 0
              ? 1.65
              : fixture.position[2],
          ]}
          intensity={fixture.watts * 0.075}
          distance={10}
          decay={2}
          color={
            levelId === 'split-signal'
              ? splitLight(fixture.position)
              : duskRuntime
                ? fixture.position[2] < 0
                  ? '#ffcc94'
                  : '#8de5f1'
                : levelId === 'empty-room'
                  ? fixture.position[2] < -3
                    ? '#ffdaaa'
                    : '#c0ebf5'
                  : '#d5e8ef'
          }
        />
      ))}
    </>
  )
}
