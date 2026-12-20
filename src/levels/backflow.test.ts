import { readFile } from 'node:fs/promises'
import {
  Box3,
  Mesh,
  Triangle,
  Vector3,
  Raycaster,
  PerspectiveCamera,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { expect, it } from 'vitest'
import { backflowParts, updateBackflow, remoteDisplay } from './backflow'
import {
  REVERSAL_DOORS,
  REVERSAL_EXIT,
  REVERSAL_PLATES,
} from './reversalLayout'
import { DOOR_TRAVEL } from '../puzzle/PuzzleController'
import { PLAYER } from '../player/PlayerController'

async function load() {
  const data = await readFile('public/models/environment/reversal.glb')
  const { scene } = await new GLTFLoader().parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
    '',
  )
  return { scene, parts: backflowParts(scene) }
}
it('rejects displaced gates, missing paths and stale geometry', async () => {
  const { scene, parts } = await load()
  parts.seals[1].position.y += 0.2
  expect(() => backflowParts(scene)).toThrow(/seal1/)
  parts.seals[1].position.y = 1.8
  parts.pulses[3].removeFromParent()
  expect(() => backflowParts(scene)).toThrow(/pulse3/)
})

it('rejects a cached wall-only exit before hiding the procedural target', async () => {
  const { scene } = await load()
  const target = scene.getObjectByName('Return_gold') as Mesh
  target.geometry.translate(0, 0.22, 0)
  expect(() => backflowParts(scene)).toThrow(/victory floor/)
})

it('reverses flow for the far station, latches on full charge and resets', async () => {
  const { parts } = await load()
  const plates = REVERSAL_PLATES.map(() => ({ player: false, echo: false }))
  const state = { plates, doorOpen: false, charge: 0 }
  const sample = () => {
    updateBackflow(parts, Math.PI / 10, state)
    return parts.pulses.map((p) => p.material.emissiveIntensity)
  }
  const idle = sample()
  expect(idle[1]).toBeGreaterThan(idle[3])
  plates[2].echo = true
  const returning = sample()
  expect(returning[3]).toBeGreaterThan(returning[1])
  expect(parts.stations[2].material.emissive.getHex()).toBe(0x59ffdc)
  plates[3].player = true
  state.charge = 0.5
  const charging = sample()
  expect(charging[3]).toBeGreaterThan(returning[3])
  expect(sample()).toEqual(charging)
  expect(parts.stations[3].material.emissive.getHex()).toBe(0xffae48)
  plates[3].player = false
  state.charge = 0
  expect(sample()).toEqual(returning)
  state.doorOpen = true
  state.charge = 1
  const latched = sample()
  expect(latched[1]).toBeGreaterThan(latched[3])
  expect(
    parts.pulses.every((p) => p.material.emissive.getHex() === 0x59ffdc),
  ).toBe(true)
  updateBackflow(parts, Math.PI / 10, null)
  expect(parts.pulses.map((p) => p.material.emissiveIntensity)).toEqual(idle)
})

it('follows actual lift during guarded closure and clears all three openings', async () => {
  const { parts, scene } = await load()
  const doors = REVERSAL_DOORS.map(({ id }) => ({
    id,
    open: false,
    lift: 0,
  })).reverse()
  for (const [i, { id, z }] of REVERSAL_DOORS.entries()) {
    const door = doors.find((d) => d.id === id)!
    door.lift = 0.55
    updateBackflow(parts, 0, { doors, doorOpen: false })
    expect(parts.gates[i].scale.y).toBeCloseTo(0.55 / DOOR_TRAVEL)
    expect(parts.gates[i].material.emissive.getHex()).toBe(0xffae48)
    expect(parts.seals[i].position.y).toBeCloseTo(2.35)
    expect(parts.seals[i].scale.y).toBeCloseTo(0.5)
    const seal = new Box3().setFromObject(parts.seals[i])
    expect(seal.min.z).toBeGreaterThan(z + 0.15)
    expect(seal.max.y).toBeLessThan(3.3)
    door.lift = DOOR_TRAVEL
    door.open = true
  }
  updateBackflow(parts, 4, { doors, doorOpen: true, charge: 1 })
  expect(parts.seals.every((m) => !m.visible)).toBe(true)
  scene.updateMatrixWorld(true)
  const zones = REVERSAL_DOORS.flatMap(({ z }) => [
    new Box3(
      new Vector3(-1.199, 0.03, z - 0.149),
      new Vector3(1.199, 3.6 + DOOR_TRAVEL - 0.001, z + 0.149),
    ),
    new Box3(
      new Vector3(-1.19, 0.05, z - 0.5),
      new Vector3(1.19, 3.3, z + 0.5),
    ),
  ])
  // The victory floor and dial must leave the route from the last gate clear.
  zones.push(
    new Box3(
      new Vector3(REVERSAL_EXIT.x - 1, 0.03, REVERSAL_EXIT.z - 0.7),
      new Vector3(REVERSAL_EXIT.x + 1, 2.5, REVERSAL_DOORS[2].z - 0.15),
    ),
  )
  const face = new Triangle()
  let count = 0
  scene.traverseVisible((m) => {
    if (!(m instanceof Mesh)) return
    const index = m.geometry.index!
    for (let j = 0; j < index.count; j += 3) {
      face.setFromAttributeAndIndices(
        m.geometry.attributes.position,
        index.getX(j),
        index.getX(j + 1),
        index.getX(j + 2),
      )
      for (const v of [face.a, face.b, face.c]) v.applyMatrix4(m.matrixWorld)
      if (zones.some((zone) => zone.intersectsTriangle(face)))
        throw Error(m.name + ' obstructs a gate')
      count++
    }
  })
  expect(count).toBe(11820 - 3 * 16 * 12)
  updateBackflow(parts, 0, null)
  expect(parts.gates.every((g) => !g.visible)).toBe(true)
  expect(
    parts.seals.every(
      (m) => m.visible && m.position.y === 1.8 && m.scale.y === 1,
    ),
  ).toBe(true)
})

it.each([
  [768, 432],
  [800, 450],
  [960, 540],
  [1280, 720],
  [1440, 900],
])('keeps the remote charge bars visible at %i × %i', async (w, h) => {
  const { scene } = await load()
  scene.updateMatrixWorld(true)
  const camera = new PerspectiveCamera(70, w / h, 0.05, 80)
  const ray = new Raycaster()
  for (const { x, z } of REVERSAL_PLATES.slice(2)) {
    for (const dz of [-0.6, -0.567, -0.35, 0, 0.35, 0.6]) {
      camera.position.set(
        x,
        PLAYER.radius + PLAYER.halfHeight + PLAYER.eyeOffset + 0.02,
        z + dz,
      )
      camera.updateMatrixWorld()
      for (const dx of [-0.7, 0, 0.7]) {
        const point = new Vector3(
          x + dx,
          remoteDisplay.barY - 0.06 * remoteDisplay.barScaleY,
          z - 1.5 + 0.12 + 0.05 * remoteDisplay.barScaleZ,
        )
        ray.set(camera.position, point.clone().sub(camera.position).normalize())
        ray.far = camera.position.distanceTo(point)
        expect(ray.intersectObject(scene)).toHaveLength(0)
        point.project(camera)
        expect(Math.abs(point.x)).toBeLessThan(1)
        // Reserve 32 px of padding, 24 px of controls and 4 px of clearance.
        expect(((1 - point.y) * h) / 2).toBeLessThan(h - 60)
      }
    }
  }
})

it('frames the exit sensor in gold and exposes the illuminated dial from the last gate', async () => {
  const { scene, parts } = await load()
  updateBackflow(parts, 1, { doorOpen: true, charge: 1 })
  scene.updateMatrixWorld(true)
  const { x, z } = REVERSAL_EXIT
  const down = new Vector3(0, -1, 0)
  for (const side of [-1, 1]) {
    for (const [dx, dz] of [
      [side * 0.965, 0],
      [0, side * 0.665],
    ]) {
      const ray = new Raycaster(new Vector3(x + dx, 1, z + dz), down)
      expect(ray.intersectObject(scene)[0].object.name).toBe('Return_gold')
    }
  }
  const eye = new Vector3(x, 1.66, REVERSAL_DOORS[2].z - 0.6)
  for (const [y, name] of [
    [2.47, 'Return_gold'],
    [2.08, 'Return_pulse2'],
  ] as const) {
    const direction = new Vector3(x, y, -16.87).sub(eye).normalize()
    expect(
      new Raycaster(eye, direction).intersectObject(scene)[0].object.name,
    ).toBe(name)
  }
})
