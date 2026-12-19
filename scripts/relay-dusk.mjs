// Offline only. Extend a known private export without modifying the source files.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { argv } from 'node:process'

const [, , input, output] = argv
if (!input || !output)
  throw Error('Usage: node scripts/relay-dusk.mjs H7_DIR NEW_DIR')
function source(name, hash) {
  const data = readFileSync(join(input, name))
  if (createHash('sha256').update(data).digest('hex') !== hash)
    throw Error('Unexpected H7 input: ' + name)
  return data.toString()
}

const pipe = source(
  'relay.pipe',
  '819c58d0097aabeff9fe26f1f9e84c4b236afda72d74ec7553cd6402df989de8',
)
const recipe = source(
  'dusk.toml',
  '40cb8123c6c479747272330afcce780d1b5e5d1d5fcc42b88c98576c6098ac3f',
)
const parts = []
const groups = new Map()
// Bob coordinates: X across the room, Y toward the exit, Z up.
function box(material, size, position, pitch = 0) {
  const id = 'p' + (1044 + parts.length)
  const rotation = pitch ? ' | rotate(0,' + pitch + ',0)' : ''
  const xyz = position.map((n) => n.toFixed(7)).join(',')
  parts.push(
    id +
      ' = box(' +
      size.join(',') +
      ',at=(0,0,0))' +
      rotation +
      ' | translate(' +
      xyz +
      ')',
  )
  if (!groups.has(material)) groups.set(material, [])
  groups.get(material).push(id)
}

for (const side of [-1, 1]) {
  // Leave four breaks in each band to expose the cardinal marks.
  for (let i = 0; i < 24; i++) {
    const angle = (i * Math.PI) / 12
    const cardinal = i % 6 === 0
    box(
      'ring_' + (side < 0 ? 'A_' : 'B_') + (cardinal ? 'diffuser' : 'cyan'),
      cardinal ? [0.17, 0.04, 0.06] : [0.075, 0.04, 0.207],
      [
        side * 4.7 + 0.93 * Math.cos(angle),
        11.645,
        1.84 + 0.93 * Math.sin(angle),
      ],
      -15 * i,
    )
  }
  for (const y of [-12, -8, -4, 0, 4, 8]) {
    // Keep the centre of each bay clear for the two live charge bars.
    box('structure', [0.21, 3.53, 0.52], [side * 9.855, y, 2.89])
    box('diffuser', [0.026, 2.63, 0.055], [side * 9.74, y, 2.72])
    box('structure', [0.23, 3.5, 0.4], [side * 9.85, y, 0.37], side * 22)
    box('cyan', [0.055, 2.96, 0.012], [side * 9.45, y, 0.005])
  }
}
// Keep the two materials of each rotor on one local axis.
const rotors = []
for (const [phase, x] of [
  ['A', -4.7],
  ['B', 4.7],
]) {
  for (const material of ['diffuser', 'cyan']) {
    const key = 'ring_' + phase + '_' + material
    const ids = groups.get(key)
    groups.delete(key)
    const template = recipe
      .split('[[groups]]')
      .find((block) => block.includes('name = "Relay_' + material + '"'))
    rotors.push(
      '[[groups]]' +
        template
          .replaceAll('Relay_' + material, 'Relay_' + key)
          .replace(/^parts = .*$/m, 'parts = ' + JSON.stringify(ids))
          .replace(/^pivot = .*$/m, 'pivot = [' + x + ', 1.84, -11.645]'),
    )
  }
}
const derived = recipe
  .replaceAll('meshes = 7', 'meshes = ' + (7 + rotors.length))
  .replace('parts = 1044', 'parts = ' + (1044 + parts.length))
  .replace('triangles = 12784', 'triangles = ' + (12784 + 12 * parts.length))
  .replace(/name = "Relay_(\w+)"\nparts = \[([^\n]+)\]/g, (row, key) => {
    const ids = groups.get(key)
    if (!ids) return row
    groups.delete(key)
    return (
      row.slice(0, -1) +
      ', ' +
      ids.map((id) => JSON.stringify(id)).join(', ') +
      ']'
    )
  })
if (groups.size) throw Error('Missing material group')
mkdirSync(output)
writeFileSync(
  join(output, 'relay.pipe'),
  pipe.trimEnd() + '\n' + parts.join('\n') + '\n',
)
writeFileSync(join(output, 'dusk2.toml'), derived + '\n' + rotors.join('\n'))
