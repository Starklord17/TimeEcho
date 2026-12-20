import { Mesh, MeshStandardMaterial, Vector3, type Object3D } from 'three'
import type { PuzzleRuntime } from '../puzzle/PuzzleRuntime'
import { CONVERGENCE_PLATES, CONVERGENCE_DOOR } from './convergenceLayout'

export const triadColors = ['#49dcef', '#ff8ebd', '#ffda82']
export const displayY = 1.86
export const displayZ = CONVERGENCE_DOOR.z + 0.28

export function triadParts(scene: Object3D) {
  const root = scene.getObjectByName('Environment_Static')
  function part(id: string, pivot = new Vector3()) {
    const name = 'Triad_' + id
    const mesh = root?.getObjectByName(name)
    if (
      !(mesh instanceof Mesh) ||
      mesh.parent !== root ||
      !(mesh.material instanceof MeshStandardMaterial) ||
      mesh.material.name !== name ||
      mesh.position.distanceTo(pivot) > 0.0001
    )
      throw Error('Convergence: invalid display ' + name)
    return mesh
  }
  return {
    lanes: ['west', 'east', 'axis'].map((name) => part(name)),
    rings: CONVERGENCE_PLATES.map(({ x }, i) =>
      part('ring' + i, new Vector3(x, displayY, displayZ)),
    ),
  }
}

type State = Pick<PuzzleRuntime, 'plates' | 'charge' | 'doorOpen' | 'doorLift'>
export function stationColor(state: State | null, i: number) {
  const p = state?.plates?.[i]
  return p?.player ? '#ffae48' : p?.echo ? '#59ffdc' : triadColors[i]
}

// Collapse the central readout into the moving panel before it reaches the lintel.
export function followPanel(object: Object3D, index: number, lift: number) {
  const rise = CONVERGENCE_PLATES[index].x === CONVERGENCE_DOOR.x ? lift : 0
  object.position.y = displayY + rise
  object.visible = rise < 0.85
  object.scale.setScalar(Math.max(0.001, 1 - rise / 0.85))
}

export function updateTriad(
  parts: ReturnType<typeof triadParts>,
  seconds: number,
  state: State | null,
) {
  const q = state?.charge ?? 0
  parts.lanes.forEach(({ material }, i) => {
    const p = state?.plates?.[i]
    material.emissive.set(stationColor(state, i))
    material.emissiveIntensity =
      (p?.player || p?.echo
        ? 1
        : 0.5 + 0.09 * Math.sin(2 * seconds - (i * 2 * Math.PI) / 3)) +
      q * 0.2
    const ring = parts.rings[i]
    followPanel(ring, i, state?.doorLift ?? 0)
    ring.rotation.z =
      (1 - q) *
      (0.18 * Math.sin(seconds + (i * 2 * Math.PI) / 3) + (i * Math.PI) / 6)
    ring.material.emissive.set(
      state?.doorOpen ? '#59ffdc' : stationColor(state, i),
    )
    ring.material.emissiveIntensity = 0.68 + q * 0.56
  })
}
