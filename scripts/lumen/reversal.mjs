import { readFileSync } from 'node:fs'
import { argv } from 'node:process'
import { URL } from 'node:url'
import { room } from './room.mjs'

if (!argv[2])
  throw Error('Usage: node scripts/lumen/reversal.mjs NEW_DIRECTORY')
const layout = JSON.parse(
  readFileSync(
    new URL('../../assets/blender/environment-layout.json', import.meta.url),
    'utf8',
  ),
).levels.find((l) => l.id === 'reversal')
const ice = [[0.018, 0.18, 0.28], 0.2, 0.44, [0.048, 0.65, 0.98]]
const ember = [[0.38, 0.073, 0.025], 0.22, 0.48, [1, 0.2, 0.065]]
const { box, write } = room(
  'Return',
  {
    shell: [[0.014, 0.023, 0.042], 0.26, 0.66],
    steel: [[0.061, 0.103, 0.149], 0.32, 0.5],
    tile: [[0.077, 0.125, 0.16], 0.23, 0.59],
    ivory: [[0.52, 0.57, 0.55], 0.16, 0.66],
    glass: [[0.66, 0.78, 0.8], 0.12, 0.55, [0.65, 0.74, 0.76]],
    gold: [[0.45, 0.22, 0.065], 0.31, 0.4, [0.95, 0.46, 0.1]],
    ice,
    ember,
    seal0: ice,
    seal1: ice,
    seal2: ember,
    entry: ice,
    inner: ice,
    exit: ember,
    station0: ice,
    station1: ice,
    station2: ember,
    station3: ember,
    pulse0: ember,
    pulse1: ember,
    pulse2: ember,
    pulse3: ember,
  },
  Object.fromEntries(
    layout.doors.flatMap(({ id, z }, i) => [
      [id, [0, 0.24, z]],
      ['seal' + i, [0, 1.8, z + 0.208]],
    ]),
  ),
)

// The walkway is uninterrupted. Each sliding gate needs its own slot above.
box('shell', [0, -0.165, -1], [12.6, 0.27, 32.6])
for (const { position, size, window } of layout.boxes.slice(1)) {
  if (!window) {
    box('shell', position, size)
    continue
  }
  const [x, , z] = position
  box('shell', [x, 0.7, z], [4.8, 1.4, 0.3])
  box('shell', [x, 3, z], [4.8, 1.2, 0.3])
  for (const s of [-1, 1]) box('shell', [x + s * 1.8, 1.9, z], [1.2, 1, 0.3])
}
for (let x = -5; x <= 5; x += 2) {
  for (let z = -16; z <= 14; z += 2)
    box('tile', [x, -0.015, z], [1.975, 0.03, 1.975])
  for (let z = -16.5; z < 15; z++) {
    const gate = layout.doors.find(
      (d) => Math.abs(x) < 2 && Math.abs(z - d.z) < 1,
    )
    box(
      'steel',
      [x, 3.67, z + (gate ? Math.sign(z - gate.z) * 0.08 : 0)],
      [1.978, 0.14, gate ? 0.66 : 0.98],
    )
  }
}
for (const {
  position: [x, , z],
} of layout.fixtures) {
  box('shell', [x, 3.537, z], [2.36, 0.12, 0.41])
  box('glass', [x, 3.461, z], [1.86, 0.047, 0.19])
}
for (const {
  position: [x, y, z],
} of layout.windows) {
  for (const h of [1.35, 2.45]) box('steel', [x, h, z], [2.56, 0.095, 0.41])
  for (const u of [-1, 1])
    box('steel', [x + u * 1.25, y, z], [0.09, 1.02, 0.41])
  for (const u of [-0.8, 0, 0.8]) box('steel', [x + u, y, z], [0.035, 1, 0.084])
}

for (const [i, { id, z }] of layout.doors.entries()) {
  // Leave the centre point clear. Each hourglass contracts as its panel rises.
  const seal = 'seal' + i
  for (const half of [-1, 1]) {
    box(seal, [0, 1.8 + half * 0.89, z + 0.208], [1.42, 0.058, 0.031])
    for (const side of [-1, 1]) {
      box(
        seal,
        [side * 0.346, 1.8 + half * 0.47, z + 0.208],
        [0.99, 0.043, 0.031],
        side * half * 53,
      )
      box(
        seal,
        [side * 0.89, 1.8 + half * 0.91, z + 0.208],
        [0.045, 0.45, 0.031],
      )
    }
    for (let j = 0; j < 3; j++)
      box(
        seal,
        [0, 1.8 + half * (0.42 + 0.128 * j), z + 0.208],
        [0.14 + j * 0.17, 0.038, 0.031],
      )
  }
  box('shell', [0, 7.45, z], [2.8, 0.1, 0.58])
  for (const side of [-1, 1]) {
    const tint = side < 0 ? 'ice' : 'ember'
    box('steel', [side * 1.32, 5.45, z], [0.18, 3.9, 0.49])
    // Both faces indicate actual panel lift, including a guarded partial closure.
    for (const face of [-1, 1]) {
      box('steel', [side * 1.41, 1.8, z + face * 0.19], [0.26, 3.58, 0.08])
      box(id, [side * 1.42, 1.8, z + face * 0.257], [0.062, 3.12, 0.035])
      box('ivory', [side * 3.7, 0.75, z + face * 0.185], [3.8, 0.97, 0.064])
      box('ivory', [side * 3.7, 2.99, z + face * 0.185], [3.8, 0.87, 0.064])
      box(tint, [side * 3.7, 3.32, z + face * 0.23], [3.28, 0.043, 0.021])
      // Stacked notches number the gates from either direction.
      for (let j = 0; j <= i; j++)
        box(
          'shell',
          [side * (2.15 + j * 0.19), 2.96, z + face * 0.236],
          [0.094, 0.36, 0.034],
          side * 23,
        )
    }
    box('steel', [side * 5.46, 1.85, z + 0.19], [0.74, 1.4, 0.077])
    for (const flip of [-1, 1])
      box(
        tint,
        [side * 5.46, 1.85 + flip * 0.286, z + 0.251],
        [0.68, 0.046, 0.032],
        side * flip * 57,
      )
    if (i === 2) box('steel', [side * 3.69, 1.9, z + 0.18], [2.66, 1.22, 0.052])
  }
}
// Opposed fins and segmented light tracks run back along the ceiling.
for (const s of [-1, 1]) {
  const tint = s < 0 ? 'ice' : 'ember'
  for (let k = -16; k <= 14; k += 2) {
    box('ivory', [s * 5.96, 1.8, k], [0.072, 2.94, 1.936])
    box('steel', [s * 5.93, 1.8, k + 0.96], [0.088, 3.5, 0.096])
    box(tint, [s * 5.9, 0.38, k], [0.042, 0.047, 1.74])
  }
  for (const k of [-15, -12, -8, -4, 0, 4, 7, 10, 13]) {
    box('steel', [s * 5.47, 3.06, k], [1.34, 0.19, 0.22], -s * 45)
    box(tint, [s * 5.38, 2.97, k], [1.18, 0.044, 0.107], -s * 45)
    box('shell', [s * 2.57, 3.526, k], [5.14, 0.14, 0.21])
  }
  for (const k of [-13.5, -6, 2, 10.5]) {
    box(
      'shell',
      [s * 1.01, 3.472, k],
      [0.31, 0.14, k === 10.5 ? 8.42 : k === -13.5 ? 6.42 : 7.42],
    )
  }
  for (let j = 0; j < 48; j++) {
    const k = 13 - j * 0.56
    if (layout.doors.some((d) => Math.abs(k - d.z) < 0.39)) continue
    box(
      s < 0 ? tint : 'pulse' + (j % 4),
      [s * 1.01, 3.376, k],
      [0.175, 0.034, 0.365],
    )
  }
  for (const x of [1, 3, 5])
    box('ivory', [s * x, 1.8, 14.95], [1.96, 3.13, 0.09])
  box('gold', [s * 1.25, 1.64, -16.907], [0.078, 2.83, 0.065])
}
// Frame the existing readouts without covering their signals or fill bars.
for (const [i, { x, z }] of layout.plates.entries()) {
  const channel = 'station' + i
  for (const s of [-1, 1]) {
    box(channel, [x + 1.04 * s, 0.008, z], [0.04, 0.014, 2.12])
    box(channel, [x, 0.008, z + 1.04 * s], [2.04, 0.014, 0.04])
    if (i >= 2) {
      box('steel', [x + 0.833 * s, 0.86, z - 1.395], [0.106, 1.62, 0.027])
      box(channel, [x + 0.833 * s, 0.86, z - 1.367], [0.036, 1.45, 0.024])
      box(channel, [x, 0.95 + 0.675 * s, z - 1.377], [1.49, 0.035, 0.03])
    }
  }
}
for (let i = 0; i < 36; i++)
  box('pulse' + (i % 4), [5.32, 0.01, 11 - i * 0.56], [0.108, 0.016, 0.36])
box('gold', [0, 3.075, -16.91], [2.58, 0.068, 0.064])
write(argv[2], [-6.3, -0.3, -17.3], [6.3, 7.5, 15.3], 12000)
