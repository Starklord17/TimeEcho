import type { RapierContext } from '@react-three/rapier'

export type Position = { x: number; y: number; z: number }
export type PuzzleDoor = { id: string; open: boolean; lift: number }

export interface PuzzleRuntime {
  readonly platePlayer: boolean
  readonly plateEcho: boolean
  readonly playerAtRemote?: boolean
  readonly doorOpen: boolean
  readonly doorLift: number
  readonly doors?: readonly PuzzleDoor[]
  readonly plates?: readonly { player: boolean; echo: boolean }[]
  readonly charge?: number
  // A zero step refreshes sensors after reset without advancing puzzle time.
  update(player: Position, echoes: readonly Position[], step?: number): void
  reset(): void
  reachedExit(player: Position): boolean
  dispose(world: RapierContext['world']): void
}
