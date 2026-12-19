import { URL } from 'node:url'
import { readFileSync } from 'node:fs'
import { argv } from 'node:process'
import { room } from './room.mjs'

if (!argv[2])
  throw Error('Usage: node scripts/lumen/split-signal.mjs NEW_DIRECTORY')
const layout = JSON.parse(
  readFileSync(
    new URL('../../assets/blender/environment-layout.json', import.meta.url),
    'utf8',
  ),
).levels.find((l) => l.id === 'split-signal')
const cyan = [[0.02, 0.23, 0.3], 0.18, 0.4, [0.02, 0.58, 0.78]]
const violet = [[0.19, 0.09, 0.32], 0.18, 0.4, [0.48, 0.25, 0.96]]
const { box, write } = room(
  'Split',
  {
    shadow: [[0.009, 0.017, 0.029], 0.22, 0.68],
    frame: [[0.05, 0.092, 0.126], 0.23, 0.75],
    tile: [[0.09, 0.15, 0.19], 0.24, 0.56],
    porcelain: [[0.44, 0.57, 0.58], 0.16, 0.66],
    glass: [[0.62, 0.81, 0.82], 0.1, 0.54, [0.48, 0.7, 0.73]],
    brass: [[0.76, 0.32, 0.045], 0.3, 0.48, [0.78, 0.265, 0.018]],
    cyan,
    violet,
    left: cyan,
    right: violet,
    charge: cyan,
  },
  { charge: [0, 0.42, layout.door.z] },
)

box('shadow', [0, -0.165, 0], [16.6, 0.27, 18.6])
for (const { position, size } of layout.boxes.slice(1))
  box('shadow', position, size)
for (let x = -7; x <= 7; x += 2) {
  for (let z = -8; z <= 8; z += 2)
    box('tile', [x, -0.015, z], [1.976, 0.03, 1.976])
  // Leave a slot above the sliding door.
  for (let z = -8.5; z <= 8.5; z++) {
    const gap = Math.abs(x) === 1 && Math.abs(z + 6) === 0.5
    box(
      'frame',
      [x, 3.67, z + (gap ? Math.sign(z + 6) * 0.08 : 0)],
      [1.98, 0.14, gap ? 0.66 : 0.98],
    )
  }
}
box('shadow', [0, 7.45, -6], [2.8, 0.1, 0.6])
for (const {
  position: [x, , z],
} of layout.fixtures) {
  box('shadow', [x, 3.545, z], [2.08, 0.1, 0.42])
  box('glass', [x, 3.482, z], [1.84, 0.04, 0.18])
}

// A segmented outline matches the glyph on the physical plate.
function glyph(material, x, y, z, radius, sides, depth = 0.034) {
  const half = Math.PI / sides
  for (let i = 0; i < sides; i++) {
    const a = 2 * i * half
    const d = radius * Math.cos(half)
    box(
      material,
      [x + d * Math.sin(a), y - d * Math.cos(a), z],
      [
        2 * radius * Math.sin(half) * (sides === 3 ? 0.88 : 0.92),
        radius * 0.095,
        depth,
      ],
      (i * 360) / sides,
    )
  }
}

for (const { x, z } of layout.plates) {
  const s = Math.sign(x),
    tint = s < 0 ? 'cyan' : 'violet',
    channel = s < 0 ? 'left' : 'right',
    sides = s < 0 ? 3 : 24
  // Double rails fork at spawn and run to the plate.
  for (const offset of [-0.14, 0.14]) {
    box(
      tint,
      [s * (2.8 + offset / 2), 0.006, 5.48 + offset],
      [4.4 + offset, 0.01, 0.045],
    )
    box(
      tint,
      [x + s * offset, 0.006, 1.745 + offset / 2],
      [0.045, 0.01, 7.47 + offset],
    )
  }
  for (const end of [-1, 1]) {
    box(channel, [x + end * 1.04, 0.012, z], [0.05, 0.016, 2.12])
    box(channel, [x, 0.012, z + end * 1.04], [2.03, 0.016, 0.05])
  }
  // Mount the glyphs on the two divider noses. The narrow profile
  // keeps the corners clear when walking around the fork.
  const sign = s * 2
  box('frame', [sign, 1.51, 4.105], [0.6, 0.66, 0.04])
  box('shadow', [sign, 1.51, 4.128], [0.55, 0.59, 0.01])
  glyph(channel, sign, 1.51, 4.145, 0.226, sides, 0.018)
  for (const flank of [-1, 1]) {
    box(tint, [sign, 1.51 + flank * 0.276, 4.141], [0.26, 0.016, 0.012])
    box('porcelain', [sign + flank * 0.282, 1.51, 4.128], [0.018, 0.46, 0.01])
    for (const step of [0.47, 0.92, 1.37])
      box(
        tint,
        [s * step, 0.009, 3.83 + flank * 0.14],
        [0.39, 0.015, 0.06],
        0,
        s * flank * 47,
      )
  }
  // Paired lines carry each signal through the central passage.
  box(channel, [s * 1.6, 0.009, -0.98], [0.05, 0.015, 9.36])
  for (const k of [-3, -1, 1, 3]) {
    box('frame', [s * 1.76, 1.56, k], [0.029, 0.29, 1.91])
    box(tint, [s * 1.738, 1.56, k], [0.018, 0.038, 1.75])
    for (let i = 0; i < 4; i++)
      box(
        'frame',
        [s * 1.754, 0.69 + i * 0.098, k + 0.56],
        [0.042, 0.036, 0.38],
      )
  }
  // Ribbed fins, with strips on both faces of each dividing wall.
  for (const end of [-1, 1]) {
    box('frame', [2 * s, 1.8, 4.045 * end], [0.42, 3.59, 0.09])
    box(channel, [2 * s, 1.8, 4.107 * end], [0.075, 2.97, 0.03])
    for (const h of [0.22, 3.38])
      box('porcelain', [2 * s, h, 4.11 * end], [0.36, 0.32, 0.04])
    for (const k of [-3, -1, 1, 3]) {
      box('porcelain', [2 * s + end * 0.19, 1.84, k], [0.076, 2.79, 1.925])
      box('frame', [2 * s + end * 0.199, 0.22, k], [0.09, 0.36, 1.97])
      box(tint, [2 * s + end * 0.23, 3.31, k], [0.035, 0.056, 1.85])
    }
  }
  for (const k of [-8, -6, -4, -2, 0, 2, 4, 6, 8]) {
    box('porcelain', [7.96 * s, 1.8, k], [0.076, 2.97, 1.91])
    box('frame', [7.91 * s, 1.8, k + 0.95], [0.09, 3.56, 0.095])
    box(tint, [7.9 * s, 0.355, k], [0.04, 0.054, 1.72])
  }
  for (const k of [-3.7, -1.85, 0.55, 2.42, 5.1, 7.32]) {
    box('shadow', [5 * s, 3.505, k], [5.9, 0.17, 0.21])
    for (const flank of [-1, 1]) {
      box('frame', [x + flank * 2.47, 3.07, k], [1.19, 0.17, 0.19], -flank * 45)
      box(tint, [x + flank * 1.44, 3.401, k], [1.04, 0.03, 0.085])
    }
  }
  for (const k of [-3.1, -1.55, 1.55, 3.1]) {
    box('shadow', [0.925 * s, 3.505, k], [1.85, 0.17, 0.16])
    box(channel, [0.91 * s, 3.395, k], [1.63, 0.042, 0.066])
  }
  // Each bay feeds the paired gauges at the gate.
  box('frame', [1.32 * s, 5.45, -6], [0.18, 3.9, 0.5])
  box('frame', [1.38 * s, 1.8, -5.806], [0.32, 3.57, 0.085])
  box(tint, [1.49 * s, 1.8, -5.749], [0.028, 3.07, 0.025])
  box('charge', [1.38 * s, 1.8, -5.735], [0.092, 2.76, 0.044])
  box('frame', [x, 1.8, -5.808], [3.3, 3.49, 0.08])
  box('shadow', [x, 1.8, -5.75], [2.91, 2.92, 0.04])
  glyph('porcelain', x, 1.78, -5.704, 1.23, sides)
  glyph(channel, x, 1.78, -5.704, 0.91, sides)
  glyph(tint, x, 1.78, -5.704, 0.49, sides)
  for (const flank of [-1, 1]) {
    box('charge', [x + flank * 1.37, 1.8, -5.659], [0.058, 2.76, 0.036])
    for (let i = 0; i < 7; i++)
      box(
        channel,
        [x + flank * 1.37, 1.05 + i * 0.25, -5.7],
        [0.11, 0.054, 0.043],
      )
  }
  box(channel, [x, 0.014, -4.87], [0.062, 0.02, 1.59])
  box(channel, [s * 3.19, 0.014, -5.67], [3.66, 0.02, 0.065])
  for (const k of [1, 3, 5, 7]) {
    for (const end of [-1, 1])
      box('porcelain', [k * s, 1.8, 8.95 * end], [1.95, 3.24, 0.09])
  }
  box('brass', [1.06 * s, 0.014, -7.42], [0.045, 0.022, 2.71])
  box('brass', [1.12 * s, 1.59, -8.87], [0.066, 2.9, 0.055])
}
box('brass', [0, 2.99, -8.87], [2.23, 0.07, 0.055])
box('brass', [layout.exit.x, 0.01, layout.exit.z], [2, 0.024, 1.4])
write(argv[2], [-8.3, -0.3, -9.3], [8.3, 7.5, 9.3], 9000)
