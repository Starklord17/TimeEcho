// Shared by the offline Lumen recipe and the instanced exit displays.
// The long approach runs from the Reversal gate to the edge of its sensor.
export function victory(
  box,
  floor,
  wall,
  { x: exitX, z: exitZ },
  approach = 4,
  scale = 1,
) {
  const dialY = 1.79
  for (const side of [-1, 1]) {
    const tint = side < 0 ? 'ice' : 'ember'
    for (const x of [2.38, 3.8, 5.22]) {
      box('ivory', [side * x, 1.8, wall + 0.05], [1.38, 2.94, 0.088])
      box('steel', [side * x, 1.8, wall + 0.11], [1.4, 0.56, 0.045])
      box(tint, [side * x, 1.8, wall + 0.15], [1.32, 0.046, 0.022])
      for (const y of [0.55, 3.05])
        box('steel', [side * x, y, wall + 0.11], [0.88, 0.062, 0.04])
    }
    box('steel', [side * 1.55, 1.8, wall + 0.07], [0.18, 3.6, 0.14])
    box('gold', [side * 1.55, 1.8, wall + 0.16], [0.036, 2.96, 0.024])
    for (const end of [-1, 1]) {
      box(
        'steel',
        [side * 1.24, dialY + end * 1.25, wall + 0.07],
        [0.86, 0.16, 0.14],
        side * end * 45,
      )
      box(
        'gold',
        [side * 1.24, dialY + end * 1.25, wall + 0.16],
        [0.66, 0.034, 0.022],
        side * end * 45,
      )
    }
    // A flush target exactly matches the 2 × 1.4 m exit sensor.
    floor('gold', [exitX + side * 0.965, 0.018, exitZ], [0.07, 0.014, 1.4])
    floor('gold', [exitX, 0.018, exitZ + side * 0.665], [1.86, 0.014, 0.07])
    const length = approach - 0.82
    floor(
      'gold',
      [exitX + side * 0.97, 0.009, exitZ + 0.75 + length / 2],
      [0.034, 0.014, length],
    )
    const count = approach >= 4 ? 8 : 4
    const step = (approach - 0.88) / count
    for (let j = 0; j < count; j++)
      floor(
        'pulse' + (j % 4),
        [exitX + side * 0.82, 0.011, exitZ + approach - 0.34 - j * step],
        [0.074, 0.015, (step * 2) / 3],
      )
    for (let j = 0; j < 3; j++)
      floor(
        'gold',
        [exitX + side * 0.185, 0.021, exitZ + 0.36 - j * 0.35],
        [0.42, 0.012, 0.061],
        0,
        -side * 32,
      )
  }
  floor('shell', [exitX, 0.006, exitZ], [2, 0.012, 1.4])
  const dial = (key, [x, y, z], [w, h, d], roll) =>
    box(
      key,
      [exitX + (x - exitX) * scale, dialY + (y - dialY) * scale, z],
      [w * scale, h * scale, d],
      roll,
    )
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16
    const cardinal = i % 8 === 0
    const point = (radius, depth) => [
      exitX + radius * Math.sin(a),
      dialY - radius * Math.cos(a),
      wall + depth,
    ]
    dial('steel', point(1.18, 0.058), [0.221, 0.265, 0.104], i * 11.25)
    dial(
      cardinal ? 'gold' : 'pulse' + (i % 4),
      point(1.18, 0.138),
      cardinal ? [0.085, 0.36, 0.036] : [0.178, 0.061, 0.036],
      i * 11.25,
    )
  }
  for (const end of [-1, 1]) {
    dial(
      'gold',
      [exitX, dialY + end * 0.68, wall + 0.136],
      [1.14, 0.057, 0.034],
    )
    for (const side of [-1, 1])
      dial(
        'gold',
        [exitX + side * 0.245, dialY + end * 0.34, wall + 0.137],
        [0.79, 0.052, 0.031],
        side * end * 53,
      )
    for (let j = 0; j < 3; j++)
      dial(
        'pulse' + (end > 0 ? 2 - j : j + 1),
        [exitX, dialY + end * (0.29 + j * 0.12), wall + 0.13],
        [0.14 + j * 0.16, 0.055, 0.032],
      )
  }
}
