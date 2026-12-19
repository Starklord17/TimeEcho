// Offline Lumen v0.1.0 adapter. Author in Three coordinates, emit Bob Z-up boxes.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export function room(prefix, palette, pivots = {}) {
  const pipe = [],
    groups = new Map()
  function box(material, [x, y, z], [w, h, d], roll = 0, yaw = 0) {
    if (
      !palette[material] ||
      ![x, y, z, w, h, d, roll, yaw].every(Number.isFinite) ||
      Math.min(w, h, d) <= 0
    )
      throw Error('Invalid box: ' + material)
    const id = 'p' + pipe.length
    const rotate = roll || yaw ? ' | rotate(0,' + -roll + ',' + yaw + ')' : ''
    pipe.push(
      id +
        ' = box(' +
        [w, d, h].join(',') +
        ',at=(0,0,0))' +
        rotate +
        ' | translate(' +
        [x, -z, y].map((n) => n.toFixed(7)).join(',') +
        ')',
    )
    if (!groups.has(material)) groups.set(material, [])
    groups.get(material).push(id)
  }
  function write(directory, min, max, budget) {
    const json = JSON.stringify
    const profile = [
      'schema = 1',
      'units = "m"',
      'source = "room.pipe"',
      '[limits]',
      'max_meshes = ' + Object.keys(palette).length,
      'max_triangles = ' + budget,
      '[profile]',
      'root = "Environment_Static"',
      'parts = ' + pipe.length,
      'meshes = ' + groups.size,
      'triangles = ' + pipe.length * 12,
      'min = ' + json(min),
      'max = ' + json(max),
    ]
    for (const [key, ids] of groups) {
      const [rgb, metal, rough, emission = [0, 0, 0]] = palette[key]
      const name = 'name = ' + json(prefix + '_' + key)
      profile.push(
        '[[groups]]',
        name,
        'parts = ' + json(ids),
        'pivot = ' + json(pivots[key] ?? [0, 0, 0]),
        '[groups.material]',
        name,
        'base_color = ' + json([...rgb, 1]),
        'metallic = ' + metal,
        'roughness = ' + rough,
        'emissive = ' + json(emission),
        'double_sided = true',
      )
    }
    mkdirSync(directory)
    writeFileSync(join(directory, 'room.pipe'), pipe.join('\n') + '\n')
    writeFileSync(join(directory, 'room.toml'), profile.join('\n') + '\n')
  }
  return { box, write }
}
