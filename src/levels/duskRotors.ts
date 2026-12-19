import {
  Mesh,
  MeshStandardMaterial,
  Vector3,
  type Object3D,
  type BufferGeometry,
} from 'three'

// Validate the animated export before the loader publishes the environment.
export function duskRotors(scene: Object3D) {
  const root = scene.getObjectByName('Environment_Static')

  return ['A', 'B'].map((phase, i) =>
    ['cyan', 'diffuser'].map((suffix) => {
      const name = 'Relay_ring_' + phase + '_' + suffix
      const mesh = root?.getObjectByName(name)
      if (
        !(mesh instanceof Mesh) ||
        mesh.parent !== root ||
        !(mesh.material instanceof MeshStandardMaterial) ||
        mesh.material.name !== name ||
        mesh.position.distanceTo(
          new Vector3(i === 0 ? -4.7 : 4.7, 1.84, -11.645),
        ) > 1e-4 ||
        root.children.some(
          (other) =>
            other !== mesh &&
            other instanceof Mesh &&
            other.material === mesh.material,
        )
      )
        throw new Error('Dusk 2 requires the animated export: ' + name)

      return mesh as Mesh<BufferGeometry, MeshStandardMaterial>
    }),
  )
}
