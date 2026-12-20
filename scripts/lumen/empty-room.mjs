import { URL } from 'node:url'
import { argv } from 'node:process'
import { readFileSync } from 'node:fs'
import { room } from './room.mjs'

if (!argv[2])
  throw Error('Usage: node scripts/lumen/empty-room.mjs NEW_DIRECTORY')
const layout = JSON.parse(
  readFileSync(
    new URL('../../assets/blender/environment-layout.json', import.meta.url),
    'utf8',
  ),
).levels.find((l) => l.id === 'empty-room')
const wave = [[0.02, 0.27, 0.34], 0.18, 0.44, [0.012, 0.31, 0.39]]
const center = [3.64, 1.85, -2.69]
const { box, write } = room(
  'Empty',
  {
    shadow: [[0.009, 0.017, 0.029], 0.22, 0.68],
    frame: [[0.05, 0.092, 0.126], 0.23, 0.75],
    tile: [[0.09, 0.15, 0.19], 0.24, 0.56],
    porcelain: [[0.44, 0.57, 0.58], 0.16, 0.66],
    glass: [[0.62, 0.81, 0.82], 0.1, 0.54, [0.48, 0.7, 0.73]],
    brass: [[0.76, 0.32, 0.045], 0.3, 0.48, [0.78, 0.265, 0.018]],
    pulse: [[0.014, 0.32, 0.36], 0.2, 0.4, [0.016, 0.42, 0.51]],
    wave0: wave,
    wave1: wave,
    wave2: wave,
  },
  { wave0: center, wave1: center, wave2: center },
)
// Recess the substrate below the tiled walking surface.
box('shadow', [0, -0.165, 0], [12.6, 0.27, 14.6])
for (const { position, size } of layout.boxes.slice(1))
  box('shadow', position, size)
for (let x = -5; x <= 5; x += 2) {
  for (let z = -6; z <= 6; z += 2) {
    box('tile', [x, -0.015, z], [1.976, 0.03, 1.976])
    if (Math.abs(x) === 1 && Math.abs(z + 3) === 1) {
      box('frame', [x, 3.67, z + Math.sign(z + 3) * 0.16], [1.98, 0.14, 1.66])
      continue
    }
    box('frame', [x, 3.67, z], [1.98, 0.14, 1.98])
  }
}
// Pocket extends above the partition. Keep the whole moving panel clear.
box('shadow', [0, 7.45, -3], [2.8, 0.1, 0.6])
for (const side of [-1, 1]) {
  box('frame', [side * 1.32, 5.45, -3], [0.18, 3.9, 0.5])
  for (const z of [-6, -4, -2, 0, 2, 4, 6]) {
    box('porcelain', [side * 5.963, 1.8, z], [0.07, 2.86, 1.93])
    box('frame', [side * 5.913, 0.31, z], [0.15, 0.24, 1.96])
    box('frame', [side * 5.91, 3.14, z], [0.16, 0.48, 1.96])
    box('glass', [side * 5.82, 2.99, z], [0.025, 0.042, 1.47])
    box('shadow', [side * 5.944, 1.8, z + 0.91], [0.08, 3.56, 0.09])
    for (let i = 0; i < 3; i++)
      box('frame', [side * 5.91, 0.62 + i * 0.09, z], [0.052, 0.04, 0.96])
  }
  for (const z of [-5, -1, 3, 5]) {
    box('frame', [side * 5.94, 1.8, z], [0.102, 3.58, 0.16])
    box('pulse', [side * 5.88, 1.78, z], [0.022, 1.35, 0.055])
    box('frame', [side * 5.54, 3.24, z], [1.09, 0.16, 0.2], side * -43)
    box('shadow', [side * 2.88, 3.53, z], [5.76, 0.12, 0.21])
    box('glass', [side * 3.62, 3.456, z], [1.64, 0.035, 0.064])
  }
  for (const x of [1, 3, 5])
    for (const z of [-6.96, 6.96])
      box('porcelain', [side * x, 1.8, z], [1.95, 3.28, 0.072])
  for (const x of [1.64, 5.63]) {
    box('frame', [side * x, 1.8, -2.795], [0.46, 3.58, 0.105])
    box('glass', [side * (x + 0.15), 1.8, -2.727], [0.034, 3.28, 0.038])
  }
  box('porcelain', [side * 3.64, 1.81, -2.822], [3.46, 3.21, 0.052])
  box('shadow', [side * 3.64, 1.85, -2.765], [3.3, 2.56, 0.072])
  for (let i = 0; i < 9; i++)
    box('frame', [side * (2.27 + i * 0.34), 0.32, -2.75], [0.21, 0.13, 0.07])
  for (const x of [2.12, 5.16])
    for (const y of [0.7, 3])
      box('brass', [side * x, y, -2.716], [0.14, 0.045, 0.04])
  // Twin guides toward the amber exit.
  box('frame', [side * 0.94, 0.003, -0.46], [0.095, 0.01, 4.74])
  box('brass', [side * 0.94, 0.012, -0.46], [0.024, 0.01, 4.74])
  box('brass', [side * 0.94, 0.006, -4.11], [0.04, 0.012, 1.82])
  box('brass', [side * 1.12, 1.58, -6.89], [0.052, 2.92, 0.09])
}
for (const {
  position: [x, , z],
} of layout.fixtures) {
  box('shadow', [x, 3.544, z === 0 ? 1.65 : z], [2.24, 0.1, 0.56])
  box('glass', [x, 3.48, z === 0 ? 1.65 : z], [1.83, 0.04, 0.22])
}
// A single triangular resonator and its reflected waveform.
for (const [radius, material, width] of [
  [1.21, 'porcelain', 0.1],
  [1, 'pulse', 0.058],
  [0.79, 'frame', 0.08],
  [0.51, 'pulse', 0.049],
]) {
  for (const angle of [0, 120, 240]) {
    const a = (angle * Math.PI) / 180
    box(
      material,
      [
        -3.64 + radius * 0.5 * Math.sin(a),
        1.61 - radius * 0.5 * Math.cos(a),
        -2.694,
      ],
      [Math.sqrt(3) * radius - 0.035, width, 0.05],
      angle,
    )
  }
}
for (let i = -17; i <= 17; i++) {
  const h =
    0.08 +
    1.74 *
      Math.exp((-i * i) / 56) *
      (0.24 + 0.76 * Math.abs(Math.cos(i * 0.57)))
  box(
    'wave' + (Math.abs(i) % 3),
    [3.64 + i * 0.082, 1.85, -2.69],
    [0.041, h, 0.045],
  )
}
// Plate outline and a pair of left-pointing floor chevrons visible at spawn.
const [{ x: px, z: pz }] = layout.plates
for (const s of [-1, 1]) {
  box('pulse', [px + s * 1.045, 0.008, pz], [0.044, 0.012, 2.12])
  box('pulse', [px, 0.008, pz + s * 1.045], [2.12, 0.012, 0.044])
}
for (const x of [-1.48, -2.03])
  for (const side of [-1, 1])
    box(
      'pulse',
      [x, 0.011, pz - 1.33 + side * 0.18],
      [0.44, 0.012, 0.069],
      0,
      -side * 55,
    )
box('brass', [layout.exit.x, 0.01, layout.exit.z], [2, 0.024, 1.4])
box('brass', [0, 2.98, -6.89], [2.27, 0.066, 0.09])
write(argv[2], [-6.3, -0.3, -7.3], [6.3, 7.5, 7.3], 6000)
