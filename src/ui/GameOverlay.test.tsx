import RAPIER from '@dimforge/rapier3d-compat'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, expect, it, vi } from 'vitest'
import { REVERSAL_PLATES } from '../levels/reversalLayout'
import { ReversalController } from '../puzzle/ReversalController'
import { useGameStore } from '../state/gameStore'
import { GameOverlay } from './GameOverlay'

// Render the live client snapshot instead of Zustand's initial server state.
vi.mock('../state/gameStore', async (importOriginal) => {
  const { useGameStore: store } =
    await importOriginal<typeof import('../state/gameStore')>()
  type State = ReturnType<typeof store.getState>
  return {
    useGameStore: Object.assign(
      (select: (state: State) => unknown) => select(store.getState()),
      store,
    ),
  }
})
vi.mock('../audio/audioSettings', () => ({
  useAudioSettings: () => ({ muted: false }),
}))

beforeAll(async () => {
  await RAPIER.init()
})

it.each([2, 3])(
  'clears the objective only for the player at remote plate %i',
  (index) => {
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
    const puzzle = new ReversalController(world, RAPIER)
    const store = useGameStore.getState
    const plates = REVERSAL_PLATES.map((p) => ({ ...p, y: 0.91 }))
    const remote = plates[index]
    const render = () => {
      store().publishPuzzle(puzzle)
      return renderToStaticMarkup(<GameOverlay />)
    }
    try {
      world.step()
      store().setLevelAccessMode('free')
      store().selectLevel('reversal')
      store().setLocked(true)
      for (const dz of [-0.35, 0, 0.35]) {
        puzzle.update({ ...remote, z: remote.z + dz }, [plates[5 - index]])
        const hud = render()
        expect(hud).not.toContain('class="objective"')
        expect(hud).toContain('class="crosshair"')
        expect(hud).toContain('reset-control is-highlighted')
        // Aggregate player and Echo occupancy stays the same.
        puzzle.update(plates[0], [remote])
        expect(render()).toContain('class="objective"')
      }
      puzzle.update(remote, [])
      expect(render()).not.toContain('class="objective"')
      puzzle.reset()
      expect(render()).toContain('class="objective"')
      puzzle.update(remote, [])
      render()
      store().selectLevel('empty-room')
      expect(store().playerAtRemote).toBe(false)
    } finally {
      useGameStore.setState(useGameStore.getInitialState(), true)
      puzzle.dispose(world)
      world.free()
    }
  },
)
