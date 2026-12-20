import { pulseColor } from '../levels/emptyPulse'
import type { PuzzleRuntime } from './PuzzleRuntime'
import { DoorVisual } from './DoorVisual'
import { PressurePlateVisual } from './PressurePlateVisual'
import { Html } from '@react-three/drei'
import { useEffect, type RefObject } from 'react'
import { useRapier } from '@react-three/rapier'
import { useGameStore } from '../state/gameStore'
import { useEnvironmentReady } from '../levels/environmentContext'
import { PuzzleSignal } from './PuzzleSignal'
import {
  DIVIDER_BOXES,
  DOOR,
  EXIT,
  PLATE,
  PuzzleController,
} from './PuzzleController'

export function TemporalPuzzle({
  runtimeRef,
}: {
  runtimeRef: RefObject<PuzzleRuntime | null>
}) {
  const { world, rapier } = useRapier()
  const open = useGameStore((state) => state.doorOpen)
  const player = useGameStore((state) => state.platePlayer)
  const echo = useGameStore((state) => state.plateEcho)
  const environment = useEnvironmentReady()
  useEffect(() => {
    const puzzle = new PuzzleController(world, rapier)
    runtimeRef.current = puzzle
    return () => {
      runtimeRef.current = null
      puzzle.dispose(world)
    }
  }, [world, rapier, runtimeRef])
  return (
    <group>
      <Html
        position={[PLATE.x, 0.65, PLATE.z]}
        center
        occlude
        style={{ pointerEvents: 'none' }}
      >
        <div className="world-label">
          <span>
            {player || echo
              ? 'SOMETHING RESPONDS.'
              : 'EVERY ACTION LEAVES AN ECHO.'}
          </span>
        </div>
      </Html>
      <Html
        position={[DOOR.x, 2.8, DOOR.z + 0.22]}
        center
        occlude
        style={{ pointerEvents: 'none' }}
      >
        <div className="world-label">
          <span>
            {open ? 'SOMETHING CHANGED.' : 'NOT EVERYTHING HAPPENS AT ONCE.'}
          </span>
        </div>
      </Html>
      {DIVIDER_BOXES.map((wall, index) => (
        <mesh key={index} position={[...wall.position]} visible={!environment}>
          <boxGeometry args={[...wall.size]} />
          <meshStandardMaterial color="#4c5155" />
        </mesh>
      ))}
      <DoorVisual runtimeRef={runtimeRef} open={open} />
      <PressurePlateVisual player={player} echo={echo} />
      <group
        position={
          environment ? [-3.64, 1.61, -2.65] : [-1.7, 2.65, DOOR.z + 0.174]
        }
      >
        <PuzzleSignal
          active={player || echo}
          activeColor={pulseColor(player, echo)}
        />
      </group>
      <group visible={!environment}>
        <mesh position={[EXIT.x, 0.02, EXIT.z]}>
          <boxGeometry args={[2, 0.04, 1.4]} />
          <meshBasicMaterial color="#efb462" />
        </mesh>
        <pointLight
          position={[EXIT.x, 1.5, EXIT.z]}
          color="#ffcf8a"
          intensity={2}
          distance={4}
        />
        {[-1.05, 1.05].map((x) => (
          <mesh key={x} position={[x, 1, -6.95]}>
            <boxGeometry args={[0.045, 2, 0.04]} />
            <meshBasicMaterial color="#efb462" />
          </mesh>
        ))}
        <mesh position={[EXIT.x, 2, -6.98]}>
          <boxGeometry args={[1.8, 0.25, 0.02]} />
          <meshBasicMaterial color="#efb462" />
        </mesh>
      </group>
    </group>
  )
}
