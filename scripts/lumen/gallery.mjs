// Split Signal and Convergence share a laboratory footprint and door slot.
export function gallery(box, layout) {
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
}
// A segmented outline matches the glyph on the physical plate.
export function glyph(box, material, x, y, z, radius, sides, depth = 0.034) {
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
