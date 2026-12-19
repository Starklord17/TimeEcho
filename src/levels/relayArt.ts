import type { LevelId } from './levelMetadata'

export const DUSK2_PATH = 'output/relay-pilot/dusk2.glb'

/** Only the development build calls this selector. Never use a URL as a filename. */
export function relayArtPath(level: LevelId, search: string) {
  if (level !== 'relay') return null
  const choices = new URLSearchParams(search).getAll('relayArt')
  if (choices.length !== 1) return null
  switch (choices[0]) {
    case 'v3':
      return 'output/relay-pilot/classic.glb'
    case 'neon':
      return 'output/relay-pilot/neon.glb'
    case 'dusk':
      return 'output/relay-pilot/dusk.glb'
    case 'dusk2':
      return DUSK2_PATH
    default:
      return null
  }
}
