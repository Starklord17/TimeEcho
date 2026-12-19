import { readFile } from 'node:fs/promises'
import {
  Box3,
  Mesh,
  PerspectiveCamera,
  Raycaster,
  Triangle,
  Vector3,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { it, expect } from 'vitest'
import { splitChannels, updateSplitChannels } from './splitChannels'
import { validateEnvironmentAsset } from './environmentAsset'
import { PLAYER } from '../player/PlayerController'
import { DOOR_TRAVEL } from '../puzzle/PuzzleController'
import { SPLIT_DOOR } from './splitSignalLayout'
import { levelMetadata } from './levelMetadata'

async function load() {
  const bytes = await readFile('public/models/environment/split-signal.glb')
  const { scene } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
    '',
  )
  validateEnvironmentAsset(scene, 'split-signal')
  return scene
}

it('rejects a displaced gauge or a missing lane so the room can fall back', async () => {
  const scene = await load()
  const { lanes, gauge } = splitChannels(scene)
  gauge.position.y += 0.1
  expect(() => splitChannels(scene)).toThrow(/Split_charge/)
  gauge.position.y -= 0.1
  lanes[0].removeFromParent()
  expect(() => splitChannels(scene)).toThrow(/Split_left/)
})

it('keeps the two actors independent and fills six gauges from their base', async () => {
  const channels = splitChannels(await load())
  const { lanes, gauge } = channels
  const player = { player: true, echo: false },
    echo = { player: false, echo: true }
  const colors = () => lanes.map((l) => l.material.emissive.getHex())
  updateSplitChannels(channels, 0, null)
  expect(colors()).toEqual([0x38d7ef, 0xb48aff])
  expect(gauge.visible).toBe(false)
  const initial = lanes.map((l) => l.material.emissiveIntensity)
  updateSplitChannels(channels, 0, null)
  expect(lanes.map((l) => l.material.emissiveIntensity)).toEqual(initial)
  updateSplitChannels(channels, 1, {
    plates: [echo, player],
    charge: 0.5,
    doorOpen: false,
  })
  expect(colors()).toEqual([0x59ffdc, 0xffae48])
  expect(gauge.visible).toBe(true)
  expect(gauge.geometry.index!.count).toBe(6 * 36)
  const half = new Box3().setFromObject(gauge)
  expect(half.min.y).toBeCloseTo(0.42)
  expect(half.max.y).toBeCloseTo(1.8)
  updateSplitChannels(channels, 2, {
    plates: [player, echo],
    charge: 1,
    doorOpen: true,
  })
  expect(colors()).toEqual([0xffae48, 0x59ffdc])
  expect(gauge.material.emissive.getHex()).toBe(0x59ffdc)
  expect(new Box3().setFromObject(gauge).max.y).toBeCloseTo(3.18)
  updateSplitChannels(channels, 0, null)
  expect(gauge.visible).toBe(false)
  expect(colors()).toEqual([0x38d7ef, 0xb48aff])
})

it('keeps the three corridors, cross aisles, door travel and exit clear', async () => {
  const scene = await load()
  scene.updateMatrixWorld(true)
  const eye = PLAYER.radius + PLAYER.halfHeight + PLAYER.eyeOffset
  const aisle = (x1: number, x2: number, z1: number, z2: number) =>
    new Box3(new Vector3(x1, eye - 0.14, z1), new Vector3(x2, eye + 0.14, z2))
  const { z, y } = SPLIT_DOOR
  const zones = [
    aisle(-7.84, 7.84, 4.16, 8.84),
    aisle(-7.84, 7.84, z + 0.15 + PLAYER.radius - 0.08, -4.16),
    aisle(-7.84, 7.84, -8.84, z - 0.31),
    aisle(-7.84, -2.31, -4.16, 4.16),
    aisle(2.31, 7.84, -4.16, 4.16),
    aisle(-1.69, 1.69, -4.16, 4.16),
    new Box3(
      new Vector3(-1.199, 0.03, z - 0.149),
      new Vector3(1.199, y * 2 + DOOR_TRAVEL - 0.001, z + 0.149),
    ),
    new Box3(
      new Vector3(-1.19, 0.05, z - 0.6),
      new Vector3(1.19, 3.3, z + 0.6),
    ),
  ]
  const face = new Triangle()
  let triangles = 0
  scene.traverse((mesh) => {
    if (!(mesh instanceof Mesh)) return
    const index = mesh.geometry.index!
    for (let i = 0; i < index.count; i += 3) {
      triangles++
      face.setFromAttributeAndIndices(
        mesh.geometry.attributes.position,
        index.getX(i),
        index.getX(i + 1),
        index.getX(i + 2),
      )
      for (const v of [face.a, face.b, face.c]) v.applyMatrix4(mesh.matrixWorld)
      if (zones.some((zone) => zone.intersectsTriangle(face)))
        throw Error(mesh.name + ' obstructs passage')
    }
  })
  expect(triangles).toBe(8448)
})

// The second cycle includes an extra memory row. Reserve the full HUD
// height measured in Chrome, plus a small gap, even on the first cycle.
it.each([
  [1024, 768],
  [900, 720],
  [960, 540],
  [1280, 720],
  [1440, 900],
])(
  'frames both entrance glyphs below the HUD at %i × %i',
  async (width, height) => {
    const scene = await load()
    scene.updateMatrixWorld(true)
    const camera = new PerspectiveCamera(70, width / height, 0.05, 80)
    camera.position.fromArray(levelMetadata('split-signal').spawn)
    camera.position.y += PLAYER.eyeOffset
    camera.updateMatrixWorld()
    const ray = new Raycaster()
    const face = new Triangle()
    for (const [i, lane] of splitChannels(scene).lanes.entries()) {
      const index = lane.geometry.index!
      let visibleFaces = 0
      for (let j = 0; j < index.count; j += 3) {
        face.setFromAttributeAndIndices(
          lane.geometry.attributes.position,
          index.getX(j),
          index.getX(j + 1),
          index.getX(j + 2),
        )
        const vertices = [face.a, face.b, face.c]
        for (const v of vertices) v.applyMatrix4(lane.matrixWorld)
        // Only the entrance glyph segments have front faces entirely in this
        // height band in the spawn half of the lane mesh.
        if (
          !vertices.every((v) => v.z > 1 && v.y > 1 && v.y < 3.1) ||
          face.getNormal(new Vector3()).z < 0.99
        )
          continue
        const center = face.getMidpoint(new Vector3())
        ray.set(
          camera.position,
          center.clone().sub(camera.position).normalize(),
        )
        expect(ray.intersectObject(scene)[0]?.distance).toBeCloseTo(
          center.distanceTo(camera.position),
          4,
        )
        for (const v of vertices) {
          v.project(camera)
          expect(Math.abs(v.x)).toBeLessThan(1 - 16 / width)
          expect(((1 - v.y) * height) / 2).toBeGreaterThan(235)
          expect(v.y).toBeGreaterThan(-1)
        }
        visibleFaces++
      }
      expect(visibleFaces).toBe((i === 0 ? 3 : 24) * 2)
    }
  },
)
