import { RELAY_EXIT } from '../levels/relayLayout'
import { duskRotors } from '../levels/duskRotors'
import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, InstancedMesh, Object3D, Vector3 } from 'three'
import type { PuzzleRuntime } from './PuzzleRuntime'
import { RelayController } from './RelayController'
import { circuits, duskProgress, rotorAngle } from './duskMotion'
import { gate } from './duskMotion'

const idle = /* @__PURE__ */ new Color(0.014, 0.34, 0.38)
const cyan = /* @__PURE__ */ new Color('#66efff'),
  amber = /* @__PURE__ */ new Color('#ffb85c'),
  ready = /* @__PURE__ */ new Color('#89ffcb')
const axis = /* @__PURE__ */ new Vector3(0, 0, 1)

// One instanced pass for the floor traces, jambs, rising sill and exit guides.
function makeWriter() {
  const transform = new Object3D(),
    delta = new Vector3()
  return (
    mesh: InstancedMesh,
    index: number,
    color: Color,
    width: number,
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    w: number,
    amount = 1,
  ) => {
    delta.set(u - x, v - y, w - z)
    transform.position.set(x, y, z).addScaledVector(delta, amount / 2)
    transform.scale.set(width, width, delta.length() * amount)
    transform.quaternion.setFromUnitVectors(axis, delta.normalize())
    transform.updateMatrix()
    mesh.setMatrixAt(index, transform.matrix)
    mesh.setColorAt(index, color)
  }
}

export function DuskEffects({
  scene,
  runtime,
}: {
  scene: Object3D
  runtime: RefObject<PuzzleRuntime | null>
}) {
  const lines = useRef<InstancedMesh>(null)
  const draw = useMemo(() => makeWriter(), [])
  const rings = useMemo(() => duskRotors(scene), [scene])
  useFrame(() => {
    const mesh = lines.current
    if (!mesh) return
    const p = runtime.current
    const { a, b, lift } = duskProgress(p instanceof RelayController ? p : null)
    rings.forEach((pair, i) => {
      const q = i === 0 ? a : b
      for (const part of pair) {
        part.rotation.z = rotorAngle(q, lift, i === 0 ? 1 : -1)
        part.material.emissiveIntensity =
          1 + q * 0.28 + 0.18 * Math.sin(lift * Math.PI)
        if (part.name.endsWith('_cyan'))
          part.material.emissive
            .copy(idle)
            .lerp(i === 0 ? cyan : amber, q)
            .lerp(ready, lift)
      }
    })
    let count = 0
    for (const { first, segments } of circuits) {
      const q = first ? a : b
      for (const { from, to, start, end } of segments) {
        if (q <= start) break
        draw(
          mesh,
          count++,
          first ? cyan : amber,
          0.028,
          ...from,
          ...to,
          Math.min(1, (q - start) / (end - start)),
        )
      }
    }
    const z = gate.z
    for (const side of [-1, 1]) {
      const x = side * gate.x
      if (b > 0)
        draw(
          mesh,
          count++,
          lift === 1 ? ready : amber,
          gate.jambWidth,
          x,
          0,
          z,
          x,
          3.4,
          z,
          b,
        )
      if (lift > 0)
        draw(
          mesh,
          count++,
          ready,
          0.05,
          side * 0.68,
          0.03,
          z,
          side * 0.68,
          0.03,
          RELAY_EXIT.z + 0.75,
          lift,
        )
    }
    if (lift > 0 && lift < 1 && p) {
      const h = p.doorLift + 0.035
      draw(mesh, count++, ready, gate.sillWidth, -1.18, h, z, 1.18, h, z)
    }
    mesh.count = count
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={lines}
      args={[
        undefined,
        undefined,
        circuits.reduce((sum, c) => sum + c.segments.length, 5),
      ]}
      frustumCulled={false}
    >
      <boxGeometry />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}
