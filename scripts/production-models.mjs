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

export async function checkProductionModels(files, read = readFile) {
  const models = files.filter((path) => /\.glb$/i.test(path)).sort()
  assert.deepEqual(models, production, 'Unexpected production GLB inventory')
  for (const path of models) {
    const bytes = await read(`dist/${path}`)
    assert(bytes.equals(await read(`public/${path}`)), `Modified GLB: ${path}`)
    if (path === 'models/environment/relay.glb') {
      // Preserve the approved room even if the source and build change together.
      assert.equal(
        createHash('sha256').update(bytes).digest('hex'),
        'bbc7b8c19c41da4060113effa84a218f430081cd751b8684cd1dca456f7f53ed',
        'Review the approved Relay asset before changing its digest',
      )
    }
  }
}
