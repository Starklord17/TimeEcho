import { gate, rotorAngle } from '../puzzle/duskMotion'
import { DOOR_TRAVEL } from '../puzzle/PuzzleController'
import { duskRotors } from './duskRotors'
import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import {
  Box3,
  BoxGeometry,
  Group,
  type Object3D,
  DoubleSide,
  Triangle,
  Mesh,
  MeshStandardMaterial,
  Raycaster,
  Vector3,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { validateEnvironmentAsset } from './environmentAsset'
import { relayArtPath } from './relayArt'
import { PLAYER } from '../player/PlayerController'
import { LEVELS } from './levelMetadata'

describe('development Relay selector', () => {
  it('only accepts one explicit known variant on Relay', () => {
    expect(relayArtPath('relay', '?relayArt=v3')).toBe(
      'output/relay-pilot/classic.glb',
    )
    expect(relayArtPath('relay', '?extra=1&relayArt=neon')).toBe(
      'output/relay-pilot/neon.glb',
    )
    expect(relayArtPath('relay', '?relayArt=dusk')).toBe(
      'output/relay-pilot/dusk.glb',
    )
    expect(relayArtPath('relay', '?relayArt=dusk2')).toBeNull()
    for (const query of [
      '?relayArt=dusk&relayArt=neon',
      '',
      '?relayArt=',
      '?relayArt=original',
      '?relayArt=../relay',
      '?relayArt=v3&relayArt=neon',
      '?relayArt=constructor',
    ]) {
      expect(relayArtPath('relay', query)).toBeNull()
    }
    for (const { id } of LEVELS)
      if (id !== 'relay') {
        for (const variant of ['v3', 'neon', 'dusk', 'dusk2'])
          expect(relayArtPath(id, '?relayArt=' + variant)).toBeNull()
      }
  })
})

const shipped = 'public/models/environment/relay.glb'
// Reference pivots and Classic palette from the original Blender export (a00c211).
const pivots: Record<string, number[]> = {
  Relay_amber: [0, 0.006, -14],
  Relay_ceramic: [-9, 3.7, -15],
  Relay_cyan: [-9.93, 1.15, 6],
  Relay_diffuser: [-5, 3.388, 6],
  Relay_floor: [-9, -0.012, -15],
  Relay_recess: [0, -0.1625, 0],
  Relay_structure: [0, 3.5, 10],
}
// Linear base RGB, metalness, roughness, linear emissive RGB, emission strength.
const classicFactors: Record<string, number[]> = {
  Relay_amber: [0.590619, 0.376262, 0.162029, 0.1, 0.55, 0, 0, 0, 1],
  Relay_ceramic: [0.323143, 0.371238, 0.401978, 0.1, 0.65, 0, 0, 0, 1],
  Relay_cyan: [0.119538, 0.391572, 0.439657, 0.1, 0.55, 0, 0, 0, 1],
  Relay_diffuser: [
    0.693872, 0.799103, 0.83077, 0, 0.4, 0.693872, 0.799103, 0.83077, 1,
  ],
  Relay_floor: [0.158961, 0.201556, 0.23074, 0.1, 0.7, 0, 0, 0, 1],
  Relay_recess: [0.015209, 0.023153, 0.029557, 0, 0.8, 0, 0, 0, 1],
  Relay_structure: [0.074214, 0.104616, 0.130136, 0.2, 0.65, 0, 0, 0, 1],
}
const neonFactors: Record<string, number[]> = {
  Relay_amber: [0.87, 0.23, 0.024, 0.28, 0.32, 1, 0.22, 0.018, 1],
  Relay_ceramic: [0.27, 0.345, 0.42, 0.38, 0.37, 0, 0, 0, 1],
  Relay_cyan: [0.012, 0.38, 0.54, 0.26, 0.28, 0.012, 0.65, 1, 1],
  Relay_diffuser: [0.58, 0.86, 1, 0.16, 0.29, 0.58, 0.88, 1, 1],
  Relay_floor: [0.056, 0.086, 0.12, 0.46, 0.265, 0, 0, 0, 1],
  Relay_recess: [0.004, 0.008, 0.016, 0.4, 0.38, 0, 0, 0, 1],
  Relay_structure: [0.042, 0.067, 0.099, 0.66, 0.29, 0, 0, 0, 1],
}

const duskFactors: Record<string, number[]> = {
  Relay_amber: [0.72, 0.24, 0.042, 0.25, 0.48, 0.58, 0.15, 0.018, 1],
  Relay_ceramic: [0.24, 0.39, 0.44, 0.16, 0.72, 0, 0, 0, 1],
  Relay_cyan: [0.015, 0.38, 0.4, 0.2, 0.43, 0.014, 0.34, 0.38, 1],
  Relay_diffuser: [0.56, 0.84, 0.9, 0.1, 0.62, 0.32, 0.54, 0.62, 1],
  Relay_floor: [0.066, 0.108, 0.15, 0.22, 0.58, 0, 0, 0, 1],
  Relay_recess: [0.008, 0.016, 0.032, 0.25, 0.65, 0, 0, 0, 1],
  Relay_structure: [0.075, 0.125, 0.17, 0.32, 0.56, 0, 0, 0, 1],
}

function factors(m: MeshStandardMaterial) {
  return [
    ...m.color.toArray(),
    m.metalness,
    m.roughness,
    ...m.emissive.toArray(),
    m.emissiveIntensity,
  ]
}

async function load(path: string) {
  const bytes = await readFile(path)
  const { scene, animations } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  )
  expect(animations).toHaveLength(0)
  scene.updateMatrixWorld(true)
  validateEnvironmentAsset(scene, 'relay')
  if (path === shipped) duskRotors(scene)
  return staticRoom(scene, path === shipped ? 11 : 7)
}

function staticRoom(scene: Object3D, count = 7) {
  const root = scene.getObjectByName('Environment_Static')!
  expect(scene.children).toHaveLength(1)
  expect(scene.children[0]).toBe(root)
  expect(root.children).toHaveLength(count)
  for (const child of root.children) {
    expect(child).toBeInstanceOf(Mesh)
    expect(child.children).toHaveLength(0)
  }
  return root
}

// Expand the reachable eye positions by the camera near distance. Test
// complete faces, including thin strips crossing between sampled rays.
function cameraObstructions(room: Object3D) {
  const inset = PLAYER.radius - 0.05
  const eye = PLAYER.halfHeight + PLAYER.radius + PLAYER.eyeOffset
  const swept = new Box3(
    new Vector3(-10 + inset, eye - 0.1, -11.85 + inset),
    new Vector3(10 - inset, eye + 0.1, 16 - inset),
  )
  const face = new Triangle()
  return room.children
    .filter((child) => {
      const mesh = child as Mesh
      const index = mesh.geometry.index!
      for (let i = 0; i < index.count; i += 3) {
        mesh
          .getVertexPosition(index.getX(i), face.a)
          .applyMatrix4(mesh.matrixWorld)
        mesh
          .getVertexPosition(index.getX(i + 1), face.b)
          .applyMatrix4(mesh.matrixWorld)
        mesh
          .getVertexPosition(index.getX(i + 2), face.c)
          .applyMatrix4(mesh.matrixWorld)
        if (swept.intersectsTriangle(face)) return true
      }
      return false
    })
    .map((child) => child.name)
}

it('keeps the production Relay camera path clear', async () => {
  expect(
    cameraObstructions(await load('public/models/environment/relay.glb')),
  ).toEqual([])
})

it('keeps both production rotors clear throughout charging and lift', async () => {
  const room = await load(shipped)
  const rings = duskRotors(room)
  const sweep = new Group()
  for (const pair of rings) for (const mesh of pair) sweep.add(mesh)
  for (let frame = 0; frame <= 48; frame++) {
    const charge = Math.min(1, frame / 32)
    const lift = Math.max(0, (frame - 32) / 16)
    rings.forEach((pair, i) => {
      for (const mesh of pair)
        mesh.rotation.z = rotorAngle(charge, lift, i === 0 ? 1 : -1)
    })
    sweep.updateMatrixWorld(true)
    expect(cameraObstructions(sweep)).toEqual([])
  }
})

it('detects the old ribs and front relief without private assets', () => {
  const room = new Group()
  for (const [x, z] of [
    [-9.524, 10],
    [9.524, 10],
    [4.7, -11.58],
  ]) {
    const mesh = new Mesh(new BoxGeometry(0.028, 1.94, 0.075))
    mesh.name = String(x)
    mesh.position.set(x, 1.64, z)
    room.add(mesh)
  }
  room.updateMatrixWorld(true)
  expect(cameraObstructions(room)).toEqual(['-9.524', '9.524', '4.7'])
})

it('rejects an extra mesh hidden under a material group', async () => {
  const room = await load('public/models/environment/relay.glb')
  room.children[0].add(new Mesh(new BoxGeometry()))
  expect(() => staticRoom(room.parent!, 11)).toThrow()
})

const includeDusk = process.env.CHECK_RELAY_DUSK === '1'
const includePilot = process.env.CHECK_RELAY_PILOT === '1' || includeDusk
describe('Relay exports', () => {
  it.runIf(includeDusk)(
    'changes only material factors from Neon to Dusk',
    async () => {
      async function withoutPalette(variant: string) {
        const glb = await readFile(
          relayArtPath('relay', '?relayArt=' + variant)!,
        )
        const end = 20 + glb.readUInt32LE(12)
        const scene = JSON.parse(glb.toString('utf8', 20, end))
        for (const material of scene.materials) {
          delete material.emissiveFactor
          const pbr = material.pbrMetallicRoughness
          delete pbr.baseColorFactor
          delete pbr.metallicFactor
          delete pbr.roughnessFactor
        }
        return { scene, binary: glb.subarray(end) }
      }
      const neon = await withoutPalette('neon')
      const dusk = await withoutPalette('dusk')
      expect(dusk.scene).toEqual(neon.scene)
      expect(dusk.binary.equals(neon.binary)).toBe(true)
    },
  )
  for (const variant of ['dusk2', 'v3', 'neon', 'dusk']) {
    const production = variant === 'dusk2'
    const path = production
      ? shipped
      : relayArtPath('relay', '?relayArt=' + variant)!
    const enabled =
      production || (variant === 'dusk' ? includeDusk : includePilot)
    if (!production)
      it.runIf(enabled)(
        `keeps both walls and the partition clear for the ${variant} camera`,
        async () => {
          expect(cameraObstructions(await load(path))).toEqual([])
        },
      )
    it.runIf(enabled)(
      `checks the ${variant} room, material groups and clear doorway`,
      async () => {
        const room = await load(path)
        const parts = JSON.parse(
          await readFile('assets/blender/relay-art.json', 'utf8'),
        ) as {
          material: string
          position: number[]
          size: number[]
        }[]
        expect(parts).toHaveLength(538)
        let corners = 0,
          triangles = 0
        expect(room.children.map((child) => child.name).sort()).toEqual(
          [
            ...Object.keys(neonFactors),
            ...(variant === 'dusk2'
              ? [
                  'Relay_ring_A_cyan',
                  'Relay_ring_A_diffuser',
                  'Relay_ring_B_cyan',
                  'Relay_ring_B_diffuser',
                ]
              : []),
          ].sort(),
        )
        for (const child of room.children) {
          const mesh = child as Mesh
          if (mesh.name.startsWith('Relay_ring_')) {
            const x = mesh.name.includes('_A_') ? -4.7 : 4.7
            expect(
              mesh.position.distanceTo(new Vector3(x, 1.84, -11.645)),
            ).toBeLessThan(1e-5)
            const faces = mesh.geometry.index!.count / 3
            expect(faces).toBe(mesh.name.endsWith('cyan') ? 240 : 48)
            const ref =
              duskFactors[
                mesh.name.endsWith('cyan') ? 'Relay_cyan' : 'Relay_diffuser'
              ]
            factors(mesh.material as MeshStandardMaterial).forEach((value, i) =>
              expect(value).toBeCloseTo(ref[i], 5),
            )
            triangles += faces
            continue
          }
          expect(
            new Vector3()
              .fromArray(pivots[mesh.name])
              .distanceTo(mesh.position),
          ).toBeLessThan(1e-5)
          const { index, attributes } = mesh.geometry
          triangles += index!.count / 3
          const positions = Array.from(new Set(index!.array), (i) =>
            new Vector3()
              .fromBufferAttribute(attributes.position, i)
              .applyMatrix4(mesh.matrixWorld),
          )
          for (const part of parts.filter(
            (p) => 'Relay_' + p.material === mesh.name,
          )) {
            for (const x of [-1, 1])
              for (const y of [-1, 1])
                for (const z of [-1, 1]) {
                  const point = new Vector3(x, y, z)
                    .multiply(new Vector3().fromArray(part.size))
                    .multiplyScalar(0.5)
                    .add(new Vector3().fromArray(part.position))
                  expect(
                    positions.some((p) => p.distanceToSquared(point) < 1e-8),
                    mesh.name,
                  ).toBe(true)
                  corners++
                }
          }
          const mat = mesh.material as MeshStandardMaterial
          expect(mat).toBeInstanceOf(MeshStandardMaterial)
          expect(mat.name).toBe(mesh.name)
          expect(mat.side).toBe(DoubleSide)
          const ref =
            variant === 'v3'
              ? classicFactors[mat.name]
              : variant === 'dusk' || variant === 'dusk2'
                ? duskFactors[mat.name]
                : neonFactors[mat.name]
          factors(mat).forEach((value, i) =>
            expect(value, mat.name).toBeCloseTo(ref[i], 5),
          )
        }
        expect(triangles).toBe(variant === 'dusk2' ? 13936 : 12784)
        expect(corners).toBe(4304)
        for (const x of [-1.19, -0.6, 0, 0.6, 1.19])
          for (const y of [0.5, 1.8, 3.5, 5, 7]) {
            const ray = new Raycaster(
              new Vector3(x, y, -11.5),
              new Vector3(0, 0, -1),
              0,
              1,
            )
            expect(ray.intersectObject(room, true)).toHaveLength(0)
          }
      },
    )
  }
})

it('keeps the animated door lights behind the near plane during travel', () => {
  const room = new Group()
  for (const side of [-1, 1]) {
    const jamb = new Mesh(new BoxGeometry(gate.jambWidth, 3.4, gate.jambWidth))
    jamb.name = 'jamb'
    jamb.position.set(side * gate.x, 1.7, gate.z)
    room.add(jamb)
  }
  const sill = new Mesh(new BoxGeometry(2.36, gate.sillWidth, gate.sillWidth))
  sill.name = 'sill'
  room.add(sill)
  for (let step = 0; step <= 24; step++) {
    sill.position.set(0, 0.035 + (DOOR_TRAVEL * step) / 24, gate.z)
    room.updateMatrixWorld(true)
    expect(cameraObstructions(room)).toEqual([])
  }
})

it('requires independent rotors on both axes before mounting Dusk effects', () => {
  const root = new Group()
  root.name = 'Environment_Static'
  expect(() => duskRotors(root)).toThrow(/animated export/)
  for (const [phase, x] of [
    ['A', -4.7],
    ['B', 4.7],
  ] as const) {
    for (const suffix of ['cyan', 'diffuser']) {
      const part = new Mesh(new BoxGeometry(), new MeshStandardMaterial())
      part.name = part.material.name = 'Relay_ring_' + phase + '_' + suffix
      part.position.set(x, 1.84, -11.645)
      root.add(part)
    }
  }
  const [[ring]] = duskRotors(root)
  ring.position.x += 0.5
  expect(() => duskRotors(root)).toThrow(/animated export/)
  ring.position.x -= 0.5
  root.add(new Mesh(new BoxGeometry(), ring.material))
  expect(() => duskRotors(root)).toThrow(/animated export/)
})
