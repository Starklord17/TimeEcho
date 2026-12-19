import { Mesh, MeshStandardMaterial, Vector3, type Object3D } from 'three'
import type { SplitSignalController } from '../puzzle/SplitSignalController'
import { SPLIT_DOOR } from './splitSignalLayout'

export function splitChannels(scene: Object3D) {
  const root = scene.getObjectByName('Environment_Static')
  function channel(id: string, pivot = new Vector3()) {
    const name = 'Split_' + id
    const mesh = root?.getObjectByName(name)
    if (
      !(mesh instanceof Mesh) ||
      mesh.parent !== root ||
      !(mesh.material instanceof MeshStandardMaterial) ||
      mesh.material.name !== name ||
      mesh.position.distanceTo(pivot) > 0.0001
    )
      throw Error('Split Signal: invalid channel ' + name)
    return mesh
  }
  return {
    lanes: [channel('left'), channel('right')],
    gauge: channel('charge', new Vector3(0, 0.42, SPLIT_DOOR.z)),
  }
}

type State = Pick<SplitSignalController, 'plates' | 'charge' | 'doorOpen'>
const idle = ['#38d7ef', '#b48aff']
export function updateSplitChannels(
  { lanes, gauge }: ReturnType<typeof splitChannels>,
  seconds: number,
  state: State | null,
) {
  const q = state?.charge ?? 0
  lanes.forEach(({ material }, i) => {
    const plate = state?.plates[i]
    const pulse = Math.sin(seconds * 2 + i * Math.PI)
    material.emissive.set(
      plate?.player ? '#ffae48' : plate?.echo ? '#59ffdc' : idle[i],
    )
    material.emissiveIntensity =
      (plate?.player || plate?.echo ? 0.92 : 0.52 + 0.09 * pulse) + q * 0.19
  })
  gauge.visible = q > 0
  gauge.scale.y = Math.max(0.001, q)
  gauge.material.emissive.set(state?.doorOpen ? '#59ffdc' : '#dcfaff')
  gauge.material.emissiveIntensity = 1.15
}
