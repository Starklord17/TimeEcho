import { Buffer } from 'node:buffer'
import { readFile, readdir } from 'node:fs/promises'
import { expect, it } from 'vitest'
import { checkProductionModels } from './production-models.mjs'

const files = (await readdir('public', { recursive: true })).map((path) =>
  path.replaceAll('\\', '/'),
)
const readPublic = (path) => readFile(path.replace(/^dist\//, 'public/'))

it('accepts the shipped models and rejects a renamed pilot export', async () => {
  await checkProductionModels(files, readPublic)
  await expect(
    checkProductionModels([...files, 'assets/room-XYZ.glb'], readPublic),
  ).rejects.toThrow('inventory')
})

it.each(['relay', 'empty-room', 'split-signal', 'convergence', 'reversal'])(
  'rejects a substituted %s model in dist or in both public and dist',
  async (name) => {
    const fake = Buffer.from('replacement')
    await expect(
      checkProductionModels(files, (path) =>
        path === `dist/models/environment/${name}.glb`
          ? fake
          : readPublic(path),
      ),
    ).rejects.toThrow('Modified GLB')
    await expect(
      checkProductionModels(files, (path) =>
        path.endsWith(`/${name}.glb`) ? fake : readPublic(path),
      ),
    ).rejects.toThrow('approved model')
  },
)
