import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { it, expect } from 'vitest'
import { displayY, triadParts, updateTriad } from './triad'
import { DOOR_TRAVEL } from '../puzzle/PuzzleController'

async function load() {
  const bytes = await readFile('public/models/environment/convergence.glb')
  const { scene } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
    '',
  )
  return scene
}
it('rejects an old or damaged station model before hiding the fallback', async () => {
  const scene = await load()
  const { rings, lanes } = triadParts(scene)
  expect(new Set([...rings, ...lanes].map((m) => m.material)).size).toBe(6)
  rings[2].position.x += 0.02
  expect(() => triadParts(scene)).toThrow(/ring2/)
  rings[2].position.x = 0
  lanes[1].removeFromParent()
  expect(() => triadParts(scene)).toThrow(/east/)
})

it.each([0, 1, 2])(
  'synchronises two echoes with player on sensor %i and resets',
  async (player) => {
    const parts = triadParts(await load())
    const angles = () => parts.rings.map((m) => m.rotation.z)
    updateTriad(parts, 0, null)
    const idle = angles()
    const plates = parts.lanes.map((_, i) => ({
      player: i === player,
      echo: i !== player,
    }))
    const state = { plates, charge: 0.5, doorOpen: false, doorLift: 0 }
    updateTriad(parts, 1, state)
    expect(parts.lanes.map((m) => m.material.emissive.getHex())).toEqual(
      plates.map((p) => (p.player ? 0xffae48 : 0x59ffdc)),
    )
    const half = angles()
    updateTriad(parts, 1, state)
    expect(angles()).toEqual(half)
    updateTriad(parts, 1, { ...state, charge: 0 })
    angles().forEach((angle, i) => expect(angle).toBeCloseTo(half[i] * 2))
    for (const doorLift of [0, 0.43, 0.85, DOOR_TRAVEL]) {
      updateTriad(parts, 3, { ...state, charge: 1, doorOpen: true, doorLift })
      for (const [i, ring] of parts.rings.entries()) {
        expect(Math.abs(ring.rotation.z)).toBe(0)
        expect(ring.material.emissive.getHex()).toBe(0x59ffdc)
        expect(ring.visible).toBe(i !== 2 || doorLift < 0.85)
        expect(ring.position.y).toBeCloseTo(displayY + (i === 2 ? doorLift : 0))
        if (ring.visible)
          expect(ring.position.y + 1.03 * ring.scale.y).toBeLessThan(3.3)
      }
    }
    updateTriad(parts, 0, null)
    expect(angles()).toEqual(idle)
    expect(
      parts.rings.every(
        (m) => m.visible && m.scale.y === 1 && m.position.y === displayY,
      ),
    ).toBe(true)
  },
)
