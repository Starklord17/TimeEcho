import { Mesh, MeshStandardMaterial, Vector3, type Object3D } from 'three'
import type { PuzzleRuntime } from '../puzzle/PuzzleRuntime'

export function emptyBands(scene: Object3D) {
  const root = scene.getObjectByName('Environment_Static')
  const center = new Vector3(3.64, 1.85, -2.69)
  return [0, 1, 2].map((i) => {
    const name = 'Empty_wave' + i
    const band = root?.getObjectByName(name)
    if (
      !(band instanceof Mesh) ||
      band.parent !== root ||
      !(band.material instanceof MeshStandardMaterial) ||
      band.material.name !== name ||
      band.position.distanceTo(center) > 0.0001
    )
      throw Error('Empty Room: invalid signal band ' + name)
    return band
  })
}

export function pulseColor(player = false, echo = false) {
  return player ? '#ffae48' : echo ? '#59ffdc' : '#36cedf'
}

// Use the simulation clock, never wall time. The plate has no charge delay.
export function updateEmptyPulse(
  bands: ReturnType<typeof emptyBands>,
  seconds: number,
  puzzle: Pick<PuzzleRuntime, 'platePlayer' | 'plateEcho'> | null,
) {
  const player = puzzle?.platePlayer
  const active = player || puzzle?.plateEcho
  bands.forEach((band, i) => {
    const wave = Math.sin(seconds * (active ? 6 : 2) - (i * 2 * Math.PI) / 3)
    band.scale.y = active ? 1.03 + 0.22 * wave : 0.62 + 0.055 * wave
    band.material.emissive.set(pulseColor(player, puzzle?.plateEcho))
    band.material.emissiveIntensity = active ? 0.94 + 0.12 * wave : 0.52
  })
}
