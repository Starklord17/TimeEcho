import { readFile } from 'node:fs/promises'
import {
  BoxGeometry,
  Color,
  InstancedMesh,
  MeshBasicMaterial,
  Raycaster,
  Vector3,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { expect, it } from 'vitest'
import {
  displays,
  makeDisplay,
  illuminateDisplay,
  type DisplayLevel,
} from './victoryDisplay'

it.each(Object.keys(displays) as DisplayLevel[])(
  '%s keeps the dial and exit target visible over the shipped room',
  async (level) => {
    const { door, exit, wall } = displays[level]
    const data = await readFile('public/models/environment/' + level + '.glb')
    const { scene } = await new GLTFLoader().parseAsync(
      data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
      '',
    )
    scene.updateMatrixWorld(true)
    const { matrices, baseColors, phases } = makeDisplay(level)
    expect(matrices.length).toBeLessThanOrEqual(140)
    const mesh = new InstancedMesh(
      new BoxGeometry(),
      new MeshBasicMaterial(),
      matrices.length,
    )
    matrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, baseColors[i])
      const { y, z } = new Vector3().setFromMatrixPosition(m)
      if (z > wall + 0.21) {
        expect(y + m.elements[5] / 2).toBeLessThan(0.06)
        expect(z).toBeLessThan(door.z)
        expect(z).toBeGreaterThanOrEqual(exit.z - 0.7)
      }
    })
    function check(origin: Vector3, direction: Vector3, hex: number) {
      const [hit] = new Raycaster(
        origin,
        direction.normalize(),
      ).intersectObjects([scene, mesh])
      expect(hit.object === mesh).toBe(true)
      expect(baseColors[hit.instanceId!].getHex()).toBe(hex)
    }
    const eye = new Vector3(exit.x, 1.66, door.z - 0.25)
    check(
      eye,
      new Vector3(
        exit.x,
        1.79 + 0.68 * (exit.z - wall < 1.1 ? 0.86 : 1),
        wall + 0.195,
      ).sub(eye),
      0xffda82,
    )
    for (const [x, z] of [
      [0.965, 0],
      [-0.965, 0],
      [0, 0.665],
      [0, -0.665],
      [0, 0],
    ])
      check(
        new Vector3(exit.x + x, 1, exit.z + z),
        new Vector3(0, -1, 0),
        x || z ? 0xffda82 : 0x101820,
      )
    function pulse(t: number) {
      illuminateDisplay(mesh, phases, t)
      const color = new Color()
      mesh.getColorAt(phases[0][0], color)
      return color.getHex()
    }
    const start = pulse(0)
    expect(pulse(Math.PI / 5)).not.toBe(start)
    expect(pulse(0)).toBe(start)
  },
)
