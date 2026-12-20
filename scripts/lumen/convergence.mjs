import { URL } from 'node:url'
import { readFileSync } from 'node:fs'
import { argv } from 'node:process'
import { room } from './room.mjs'
import { gallery, glyph } from './gallery.mjs'

if (!argv[2])
  throw Error('Usage: node scripts/lumen/convergence.mjs NEW_DIRECTORY')
const layout = JSON.parse(
  readFileSync(
    new URL('../../assets/blender/environment-layout.json', import.meta.url),
    'utf8',
  ),
).levels.find((l) => l.id === 'convergence')
const stations = ['west', 'east', 'axis']
const gold = [[0.46, 0.22, 0.054], 0.36, 0.41, [0.92, 0.51, 0.16]]
const { box, write } = room(
  'Triad',
  {
    shadow: [[0.009, 0.016, 0.031], 0.22, 0.68],
    frame: [[0.045, 0.085, 0.124], 0.28, 0.61],
    tile: [[0.074, 0.12, 0.164], 0.22, 0.49],
    porcelain: [[0.45, 0.53, 0.57], 0.14, 0.62],
    glass: [[0.68, 0.81, 0.86], 0.1, 0.5, [0.57, 0.74, 0.8]],
    copper: [[0.47, 0.22, 0.096], 0.63, 0.4],
    gold,
    west: [[0.02, 0.2, 0.26], 0.2, 0.41, [0.04, 0.6, 0.74]],
    east: [[0.24, 0.09, 0.2], 0.2, 0.41, [0.81, 0.19, 0.46]],
    axis: gold,
    ring0: gold,
    ring1: gold,
    ring2: gold,
  },
  Object.fromEntries(
    layout.plates.map(({ x }, i) => ['ring' + i, [x, 1.86, -5.72]]),
  ),
)
gallery(box, layout)

// Three gilded sectors around each station display. The middle one rides the door.
for (const [i, { x, z }] of layout.plates.entries()) {
  const lane = stations[i]
  for (let j = 0; j < 36; j++) {
    const a = (j * Math.PI) / 18
    const key = j % 12 === 0
    box(
      'ring' + i,
      [x + 0.91 * Math.sin(a), 1.86 - 0.91 * Math.cos(a), -5.72],
      [key ? 0.095 : 0.127, key ? 0.22 : 0.057, 0.035],
      j * 10,
    )
  }
  for (const side of [-1, 1]) {
    box(lane, [x + side * 1.04, 0.01, z], [0.05, 0.016, 2.12])
    box(lane, [x, 0.01, z + side * 1.04], [2.03, 0.016, 0.05])
    box(lane, [x + side * 0.42, 0.008, 1.54], [0.044, 0.014, 6.92])
    box('copper', [x + side * 0.52, 0.006, 1.54], [0.082, 0.01, 6.92])
    for (let j = 0; j < 3; j++)
      box(
        lane,
        [x + side * 0.16, 0.012, 3.7 - j * 0.48],
        [0.39, 0.014, 0.057],
        0,
        -side * 36,
      )
  }
  // Faceted vaults decrease in width in the central gallery.
  const span = x === 0 ? 1.82 : 2.9
  for (const k of [-3.74, -1.87, 0.92, 3.62]) {
    box('shadow', [x, 3.5, k], [2 * span, 0.18, 0.28])
    box(lane, [x, 3.391, k], [0.6, 0.035, 0.23])
    for (const side of [-1, 1]) {
      box(
        'copper',
        [x + side * (span - 0.42), 3.04, k],
        [1.16, 0.16, 0.27],
        -side * 45,
      )
      box(
        lane,
        [x + side * (span - 0.5), 2.96, k],
        [1.07, 0.04, 0.13],
        -side * 45,
      )
      box(
        'glass',
        [x + (side * (span - 0.79)) / 2, 3.402, k],
        [span - 1.52, 0.04, 0.081],
      )
    }
  }
  if (x === 0) {
    // Continue the centre tracks past the plate to the gate.
    for (const side of [-1, 1]) {
      box(lane, [side * 0.42, 0.008, -4.85], [0.044, 0.014, 1.52])
      box('copper', [side * 0.6, 0.008, -4.85], [0.062, 0.014, 1.52])
    }
    continue
  }
  const s = Math.sign(x)
  box('frame', [x, 1.8, -5.805], [3.69, 3.57, 0.085])
  box('shadow', [x, 1.81, -5.768], [2.92, 3.12, 0.055])
  glyph(box, 'copper', x, 1.86, -5.705, 1.23, 12)
  for (const side of [-1, 1]) {
    box(lane, [x + side * 1.56, 1.8, -5.735], [0.055, 2.93, 0.04])
    for (let j = 0; j < 5; j++)
      box(
        'porcelain',
        [x + side * 1.68, 1 + j * 0.38, -5.741],
        [0.11, 0.16, 0.038],
      )
  }
  box('frame', [s * 1.32, 5.45, -6], [0.18, 3.9, 0.5])
  box('copper', [s * 1.41, 1.8, -5.81], [0.34, 3.57, 0.078])
  box('axis', [s * 1.4, 1.8, -5.74], [0.046, 3.14, 0.05])
  box(lane, [s * 3.3, 0.01, -5.65], [3.9, 0.016, 0.054])
  box(lane, [x, 0.01, -4.87], [0.055, 0.016, 1.54])
  // Station identities on the divider noses remain below the memory list.
  box('frame', [s * 2, 1.8, 4.04], [0.44, 3.59, 0.08])
  box('copper', [s * 2, 1.8, 4.09], [0.26, 3.46, 0.024])
  box(lane, [s * 2, 1.8, 4.109], [0.062, 3.24, 0.014])
  box('shadow', [s * 2, 1.44, 4.114], [0.59, 0.66, 0.035])
  glyph(box, lane, s * 2, 1.44, 4.144, 0.224, i === 0 ? 3 : 24, 0.018)
  for (const end of [-1, 1]) {
    for (const k of [-3, -1, 1, 3]) {
      box('porcelain', [s * 2 + end * 0.19, 1.75, k], [0.076, 2.87, 1.94])
      box('frame', [s * 2 + end * 0.227, 1.43, k], [0.045, 0.4, 1.95])
      box(
        s === end ? lane : 'axis',
        [s * 2 + end * 0.263, 1.43, k],
        [0.025, 0.031, 1.85],
      )
      for (const h of [0.25, 3.22])
        box('copper', [s * 2 + end * 0.21, h, k], [0.097, 0.075, 1.95])
    }
  }
  for (const k of [-8, -6, -4, -2, 0, 2, 4, 6, 8]) {
    box('porcelain', [s * 7.955, 1.74, k], [0.085, 2.95, 1.89])
    box('copper', [s * 7.91, 1.81, k + 0.94], [0.069, 3.56, 0.087])
    box(lane, [s * 7.89, 0.34, k], [0.028, 0.054, 1.72])
  }
  for (const k of [1, 3, 5, 7])
    for (const end of [-1, 1])
      box('porcelain', [s * k, 1.8, end * 8.95], [1.95, 3.21, 0.09])
  box('gold', [s * 1.05, 0.014, -7.45], [0.045, 0.023, 2.7])
  box('gold', [s * 1.09, 1.55, -8.88], [0.061, 2.88, 0.05])
}
box('gold', [0, 2.98, -8.88], [2.22, 0.052, 0.048])
box('gold', [0, 0.011, -8], [2, 0.024, 1.4])
write(argv[2], [-8.3, -0.3, -9.3], [8.3, 7.5, 9.3], 11000)
