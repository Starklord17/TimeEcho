import { Color, Object3D, type Matrix4, type InstancedMesh } from 'three'
import { DOOR, EXIT } from '../puzzle/PuzzleController'
import { CONVERGENCE_DOOR, CONVERGENCE_EXIT } from './convergenceLayout'
import { RELAY_DOOR, RELAY_EXIT } from './relayLayout'
import { SPLIT_DOOR, SPLIT_EXIT } from './splitSignalLayout'
import { victory, type VictoryBox } from './victory.mjs'

// Backflow already includes the same design in its GLB.
export const displays = {
  'empty-room': {
    door: DOOR,
    exit: EXIT,
    wall: -7,
    left: '#45d9ee',
    right: '#ffbe66',
  },
  'split-signal': {
    door: SPLIT_DOOR,
    exit: SPLIT_EXIT,
    wall: -9,
    left: '#38d7ef',
    right: '#b48aff',
  },
  convergence: {
    door: CONVERGENCE_DOOR,
    exit: CONVERGENCE_EXIT,
    wall: -9,
    left: '#49dcef',
    right: '#ff8ebd',
  },
  relay: {
    door: RELAY_DOOR,
    exit: RELAY_EXIT,
    wall: -16,
    left: '#66efff',
    right: '#ffb85c',
  },
}
export type DisplayLevel = keyof typeof displays

export function makeDisplay(level: DisplayLevel) {
  const { door, exit, wall, left, right } = displays[level]
  const colors: Record<string, string> = {
    ice: left,
    ember: right,
    steel: '#293b48',
    shell: '#101820',
    gold: '#ffda82',
  }
  const transform = new Object3D()
  const matrices: Matrix4[] = []
  const baseColors: Color[] = []
  const phases: number[][] = [[], [], [], []]
  const add: VictoryBox = (key, position, size, roll = 0, yaw = 0) => {
    transform.position.fromArray(position)
    transform.scale.fromArray(size)
    transform.rotation.set(0, (yaw * Math.PI) / 180, (roll * Math.PI) / 180)
    transform.updateMatrix()
    if (key.startsWith('pulse'))
      phases[Number(key.slice(5))].push(matrices.length)
    matrices.push(transform.matrix.clone())
    baseColors.push(new Color(colors[key] ?? '#89ffcb'))
  }
  // Cover the old gold frame. The existing rooms already have ceramic panels.
  add('shell', [exit.x, 1.8, wall + 0.163], [3.34, 3.54, 0.008])
  const wallBox: VictoryBox = (key, [x, y, z], [w, h, d], roll) => {
    if (key === 'ivory') return
    // Keep the relief clear of the camera and fit the shorter galleries.
    add(key, [x, y, wall + 0.168 + (z - wall) * 0.2], [w, h, d * 0.2], roll)
  }
  const floorBox: VictoryBox = (key, [x, y, z], size, roll, yaw) => {
    add(key, [x, y + 0.026, z], size, roll, yaw)
  }
  victory(
    wallBox,
    floorBox,
    wall,
    exit,
    door.z - exit.z,
    exit.z - wall < 1.1 ? 0.86 : 1,
  )
  return { matrices, baseColors, phases }
}

const color = new Color()
const mint = new Color('#89ffcb')
export function illuminateDisplay(
  mesh: InstancedMesh,
  phases: number[][],
  seconds: number,
) {
  phases.forEach((indices, i) => {
    color
      .copy(mint)
      .multiplyScalar(0.72 + 0.28 * Math.cos(seconds * 5 - (i * Math.PI) / 2))
    for (const index of indices) mesh.setColorAt(index, color)
  })
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
}
