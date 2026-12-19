import { describe, expect, it } from 'vitest'
import { DOOR_TRAVEL } from './PuzzleController'
import { circuits, duskProgress, rotorAngle } from './duskMotion'

describe('Dusk 2 motion', () => {
  it('loses partial charge but retains a completed first bank', () => {
    const a = { phase: 'PHASE_A' as const, charge: 0.5, doorLift: 0 }
    expect(duskProgress(a)).toEqual({ a: 0.5, b: 0, lift: 0 })
    expect(duskProgress({ ...a, charge: 0 })).toEqual(duskProgress(null))
    const b = { ...a, phase: 'PHASE_B' as const }
    expect(duskProgress(b)).toEqual({ a: 1, b: 0.5, lift: 0 })
    expect(duskProgress({ ...b, charge: 0 })).toEqual({ a: 1, b: 0, lift: 0 })
  })
  it('follows actual panel travel and clears the lift on reset', () => {
    const halfway = {
      phase: 'EXIT_OPEN' as const,
      charge: 1,
      doorLift: DOOR_TRAVEL / 2,
    }
    expect(duskProgress(halfway)).toEqual({ a: 1, b: 1, lift: 0.5 })
    expect(duskProgress({ ...halfway, phase: 'PHASE_A', charge: 0 })).toEqual({
      a: 0,
      b: 0,
      lift: 0,
    })
  })
  it('counter-rotates with a quarter turn on opening and no wall clock drift', () => {
    expect(rotorAngle(0, 0, 1)).toBe(0)
    expect(rotorAngle(0.5, 0, -1)).toBeCloseTo(-Math.PI / 2)
    expect(rotorAngle(1, 1, 1) - rotorAngle(1, 0, 1)).toBeCloseTo(Math.PI / 2)
  })
  it('connects each plate to its own rotor through contiguous segments', () => {
    expect(circuits).toHaveLength(8)
    circuits.forEach(({ segments, first }, i) => {
      expect(first).toBe(i < 4)
      expect(segments[0].start).toBe(0)
      expect(segments.at(-1)?.end).toBe(1)
      expect(segments.at(-1)?.to).toEqual([first ? -4.7 : 4.7, 0.91, -11.57])
      segments.forEach(({ start, end, from }, j) => {
        expect(end).toBeGreaterThan(start)
        if (j) {
          expect(segments[j - 1].end).toBe(start)
          expect(segments[j - 1].to).toEqual(from)
        }
      })
    })
  })
})
