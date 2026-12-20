import { readFile } from 'node:fs/promises'
import { Box3, Mesh, Triangle, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { it, expect } from 'vitest'
import { emptyBands, updateEmptyPulse } from './emptyPulse'
import { PLAYER } from '../player/PlayerController'
import { DOOR, DOOR_TRAVEL } from '../puzzle/PuzzleController'
import { TimeLoop } from '../time-loop/TimeLoop'
import { ROOM } from './room'

async function load() {
  const data = await readFile('public/models/environment/empty-room.glb')
  const { scene } = await new GLTFLoader().parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
    '',
  )
  return scene
}

it('uses three separately driven bands and rejects missing or displaced pivots', async () => {
  const scene = await load()
  const bands = emptyBands(scene)
  expect(new Set(bands.map((b) => b.material)).size).toBe(3)
  const [band] = bands
  band.position.y += 0.05
  expect(() => emptyBands(scene)).toThrow(/invalid signal/)
  band.removeFromParent()
  expect(() => emptyBands(scene)).toThrow(/invalid signal/)
})

it('responds to the plate owner, freezes at a fixed tick and resets with the cycle', async () => {
  const bands = emptyBands(await load())
  const loop = new TimeLoop()
  const player = { platePlayer: true, plateEcho: false }
  function sample(state: typeof player | null) {
    updateEmptyPulse(bands, loop.elapsedSeconds, state)
    return bands.map((b) => [
      b.scale.y,
      b.material.emissive.getHex(),
      b.material.emissiveIntensity,
    ])
  }
  const idle = sample(null)
  const first = sample(player)
  expect(first[0][1]).toBe(0xffae48)
  expect(sample(player)).toEqual(first)
  loop.advance()
  expect(sample(player)).not.toEqual(first)
  expect(sample({ platePlayer: false, plateEcho: true })[0][1]).toBe(0x59ffdc)
  loop.restart()
  expect(sample(null)).toEqual(idle)
})

it('keeps the camera, door pocket and passage clear at peak amplitude', async () => {
  const scene = await load()
  for (const band of emptyBands(scene)) band.scale.y = 1.25
  scene.updateMatrixWorld(true)
  const inset = PLAYER.radius - 0.05
  const eye = PLAYER.radius + PLAYER.halfHeight + PLAYER.eyeOffset
  // Reserve 14 cm beyond the player centre on both sides for oblique views.
  const x = ROOM.halfWidth - PLAYER.radius + 0.14,
    z = ROOM.halfDepth - inset
  const volumes = [
    new Box3(
      new Vector3(-x, eye - 0.1, DOOR.z + 0.15 + inset),
      new Vector3(x, eye + 0.1, z),
    ),
    new Box3(
      new Vector3(-x, eye - 0.1, -z),
      new Vector3(x, eye + 0.1, DOOR.z - 0.15 - inset),
    ),
    new Box3(
      new Vector3(-1.199, 0.025, DOOR.z - 0.149),
      new Vector3(1.199, ROOM.height + DOOR_TRAVEL - 0.001, DOOR.z + 0.149),
    ),
    new Box3(
      new Vector3(-1.19, 0.05, DOOR.z - 0.5),
      new Vector3(1.19, 3.3, DOOR.z + 0.5),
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
      if (volumes.some((box) => box.intersectsTriangle(face)))
        throw Error(mesh.name + ' obstructs movement')
    }
  })
  expect(triangles).toBe(4500)
})
