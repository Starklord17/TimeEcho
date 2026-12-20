import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

// Keep pilot exports out even when Vite hashes or renames a model.
const production = [
  'models/characters/echo.glb',
  ...[
    'convergence',
    'door',
    'empty-room',
    'plate',
    'relay',
    'reversal',
    'split-signal',
  ].map((name) => `models/environment/${name}.glb`),
]

const approved = new Map([
  [
    'models/environment/reversal.glb',
    'b4be41fdb8dfa6e5e03f6b92583b54cb0a852f65eb449da772a937502ddd7393',
  ],
  [
    'models/environment/convergence.glb',
    '17df242be057111b176736035ca9667df69179bd2ef2f83fdae93f0c5f28d0ad',
  ],
  [
    'models/environment/split-signal.glb',
    'f99a185c0c5bad0380d03b422ca1b7593c81ed7257f73d3fe9d83069721f9f57',
  ],
  [
    'models/environment/empty-room.glb',
    '28a759bef267cf8ae6ad27610fe234b50cea7f7c4137d3c399a26f4b1f8d1659',
  ],
  [
    'models/environment/relay.glb',
    'bbc7b8c19c41da4060113effa84a218f430081cd751b8684cd1dca456f7f53ed',
  ],
])
export async function checkProductionModels(files, read = readFile) {
  const models = files.filter((path) => /\.glb$/i.test(path)).sort()
  assert.deepEqual(models, production, 'Unexpected production GLB inventory')
  for (const path of models) {
    const bytes = await read(`dist/${path}`)
    assert(bytes.equals(await read(`public/${path}`)), `Modified GLB: ${path}`)
    const digest = approved.get(path)
    if (digest)
      assert.equal(
        createHash('sha256').update(bytes).digest('hex'),
        digest,
        `Review the approved model before changing its digest: ${path}`,
      )
  }
}
