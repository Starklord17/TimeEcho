import { RELAY_DOOR, RELAY_PLATES } from '../levels/relayLayout'
import { DOOR_TRAVEL } from './PuzzleController'
import type { RelayController } from './RelayController'

// In front of the frame but behind the eye's near plane at the partition.
export const gate = {
  x: 1.26,
  z: RELAY_DOOR.z + 0.3,
  jambWidth: 0.045,
  sillWidth: 0.055,
}

type State = Pick<RelayController, 'phase' | 'charge' | 'doorLift'>
export function duskProgress(p: State | null) {
  const a = !p ? 0 : p.phase === 'PHASE_A' ? p.charge : 1
  const b = !p || p.phase === 'PHASE_A' ? 0 : p.charge
  const lift = p?.phase === 'EXIT_OPEN' ? p.doorLift / DOOR_TRAVEL : 0
  return { a, b, lift }
}

// Absolute angles keep pause, loss of charge and cycle resets deterministic.
export function rotorAngle(charge: number, lift: number, side: number) {
  return side * Math.PI * (2 * charge * charge + 0.5 * lift)
}

type Point = [number, number, number]
export const circuits = /* @__PURE__ */ RELAY_PLATES.map(({ x, z }, i) => {
  const first = i < 4
  const lane = x + Math.sign(x) * (first ? 1.55 : 1.18)
  const end = first ? -4.7 : 4.7
  const bus = first ? -9.1 : -10.35
  const y = first ? 0.024 : 0.055
  // Route around the second row of plates. A and B cross at different heights.
  const points: Point[] = [
    [x, y, z - 0.94],
    [lane, y, z - 2.39],
    [lane, y, bus],
    [end, y, bus],
    [end, y, -11.57],
    [end, 0.91, -11.57],
  ]
  const lengths = points
    .slice(1)
    .map(([x, y, z], j) =>
      Math.hypot(x - points[j][0], y - points[j][1], z - points[j][2]),
    )
  const total = lengths.reduce((sum, n) => sum + n, 0)
  let distance = 0
  return {
    first,
    segments: lengths.map((length, j) => {
      const start = distance / total
      distance += length
      return {
        from: points[j],
        to: points[j + 1],
        start,
        end: distance / total,
      }
    }),
  }
})
