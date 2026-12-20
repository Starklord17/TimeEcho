import { Mesh, MeshStandardMaterial, Vector3, type Object3D } from 'three'
import { DOOR_TRAVEL } from '../puzzle/PuzzleController'
import type { PuzzleRuntime } from '../puzzle/PuzzleRuntime'
import { REVERSAL_DOORS, REVERSAL_PLATES } from './reversalLayout'

// Fixed within the console frame, above the bottom HUD at close range.
export const remoteDisplay = {
  iconY: 1.485,
  scale: 0.45,
  barY: 1.32,
  barScaleY: 0.5,
  barScaleZ: 0.25,
}

export function backflowParts(scene: Object3D) {
  const root = scene.getObjectByName('Environment_Static')
  function part(id: string, pivot = new Vector3()) {
    const name = 'Return_' + id
    const mesh = root?.getObjectByName(name)
    if (
      !(mesh instanceof Mesh) ||
      mesh.parent !== root ||
      !(mesh.material instanceof MeshStandardMaterial) ||
      mesh.material.name !== name ||
      mesh.position.distanceTo(pivot) > 0.0001
    )
      throw Error('Reversal: invalid signal ' + name)
    return mesh
  }
  // Older cached rooms have only a gold wall frame and no floor target.
  const target = part('gold')
  target.geometry.computeBoundingBox()
  if (target.geometry.boundingBox!.min.y > 0.02)
    throw Error('Reversal: missing victory floor marker')
  return {
    seals: REVERSAL_DOORS.map(({ z }, i) =>
      part('seal' + i, new Vector3(0, 1.8, z + 0.208)),
    ),
    gates: REVERSAL_DOORS.map(({ id, z }) => part(id, new Vector3(0, 0.24, z))),
    stations: REVERSAL_PLATES.map((_, i) => part('station' + i)),
    pulses: [0, 1, 2, 3].map((i) => part('pulse' + i)),
  }
}
type State = Pick<PuzzleRuntime, 'doors' | 'plates' | 'charge' | 'doorOpen'>
const ice = '#42d5ff',
  ember = '#ff7751',
  mint = '#59ffdc'
export function updateBackflow(
  parts: ReturnType<typeof backflowParts>,
  seconds: number,
  state: State | null,
) {
  parts.gates.forEach((mesh, i) => {
    const door = state?.doors?.find((d) => d.id === REVERSAL_DOORS[i].id)
    const fraction = (door?.lift ?? 0) / DOOR_TRAVEL
    mesh.visible = fraction > 0
    mesh.scale.y = Math.max(0.001, fraction)
    mesh.material.emissive.set(door?.open ? mint : '#ffae48')
    mesh.material.emissiveIntensity = 1.1
    const seal = parts.seals[i]
    const lift = door?.lift ?? 0
    seal.position.y = 1.8 + lift
    seal.visible = lift < 1.1
    seal.scale.setScalar(Math.max(0.001, 1 - lift / 1.1))
    seal.material.emissive.set(door?.open ? mint : i === 2 ? ember : ice)
    seal.material.emissiveIntensity =
      0.68 +
      0.1 * Math.sin(2 * seconds + i) +
      (i === 2 ? (state?.charge ?? 0) * 0.4 : 0)
  })
  parts.stations.forEach(({ material }, i) => {
    const p = state?.plates?.[i]
    material.emissive.set(
      p?.player ? '#ffae48' : p?.echo ? mint : i < 2 ? ice : ember,
    )
    material.emissiveIntensity = p?.player || p?.echo ? 1.05 : 0.55
  })
  // The far diamond sends a pulse back to the entrance hexagon.
  const far = state?.plates?.[2],
    near = state?.plates?.[3]
  const reverse = (far?.player || far?.echo) && !state?.doorOpen
  const linked = reverse || near?.player || near?.echo
  const q = state?.charge ?? 0
  parts.pulses.forEach(({ material }, i) => {
    const wave =
      0.5 + 0.5 * Math.cos(seconds * 5 + ((reverse ? 1 : -1) * i * Math.PI) / 2)
    material.emissive.set(state?.doorOpen ? mint : reverse ? ice : ember)
    material.emissiveIntensity = 0.17 + (linked ? 0.88 : 0.34) * wave + 0.6 * q
  })
}
