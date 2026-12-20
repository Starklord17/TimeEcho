import { VictoryDisplay } from '../puzzle/VictoryDisplay'
import { backflowParts } from '../levels/backflow'
import { BackflowEffects } from '../puzzle/BackflowEffects'
import { triadParts } from '../levels/triad'
import { TriadEffects } from '../puzzle/TriadEffects'
import { splitChannels } from '../levels/splitChannels'
import { SplitEffects } from '../puzzle/SplitEffects'
import { emptyBands } from '../levels/emptyPulse'
import { EmptyPulse } from '../puzzle/EmptyPulse'
import { duskRotors } from '../levels/duskRotors'
import { DuskEffects } from '../puzzle/DuskEffects'
import { levelDefinition } from '../levels/levelRegistry'
import type { LevelId } from '../levels/levelMetadata'
import type { PuzzleRuntime } from '../puzzle/PuzzleRuntime'
import { useCallback, useRef, useState } from 'react'
import { TimeLoop } from '../time-loop/TimeLoop'
import { Echo } from '../echo/Echo'
import { Physics } from '@react-three/rapier'
import { Player } from '../player/Player'
import { PHYSICS_STEP } from '../player/PlayerController'
import { relayArtPath } from '../levels/relayArt'
import { useVisualAsset } from '../levels/useVisualAsset'
import { validateEnvironmentAsset } from '../levels/environmentAsset'
import { EnvironmentContext } from '../levels/environmentContext'
import { EnvironmentLighting } from '../levels/EnvironmentLighting'

export function GameScene({ levelId }: { levelId: LevelId }) {
  const level = levelDefinition(levelId)
  const [loop] = useState(() => new TimeLoop(level.duration))
  const puzzle = useRef<PuzzleRuntime | null>(null)
  const pilot = import.meta.env.DEV
    ? relayArtPath(levelId, window.location.search)
    : null
  const dusk = levelId === 'relay' && pilot === null
  const validateEnvironment = useCallback(
    (scene: Parameters<typeof validateEnvironmentAsset>[0]) => {
      validateEnvironmentAsset(scene, levelId)
      if (dusk) duskRotors(scene)
      if (levelId === 'reversal') backflowParts(scene)
      if (levelId === 'convergence') triadParts(scene)
      if (levelId === 'split-signal') splitChannels(scene)
      if (levelId === 'empty-room') emptyBands(scene)
    },
    [levelId, dusk],
  )
  const environment = useVisualAsset(
    level.environment === 'glb'
      ? `${import.meta.env.BASE_URL}${pilot ?? `models/environment/${levelId}.glb`}`
      : null,
    validateEnvironment,
  )
  return (
    <EnvironmentContext value={!!environment}>
      <color attach="background" args={['#10191b']} />
      {environment ? (
        <>
          <primitive object={environment} dispose={null} />
          {levelId === 'empty-room' && (
            <EmptyPulse scene={environment} runtime={puzzle} loop={loop} />
          )}
          {levelId === 'split-signal' && (
            <SplitEffects scene={environment} runtime={puzzle} loop={loop} />
          )}
          {levelId === 'convergence' && (
            <TriadEffects scene={environment} runtime={puzzle} loop={loop} />
          )}
          {levelId === 'reversal' && (
            <BackflowEffects scene={environment} runtime={puzzle} loop={loop} />
          )}
          {dusk && <DuskEffects scene={environment} runtime={puzzle} />}
          {levelId !== 'reversal' && !pilot && (
            <VictoryDisplay level={levelId} runtime={puzzle} loop={loop} />
          )}
          <EnvironmentLighting
            levelId={levelId}
            loop={loop}
            duskRuntime={dusk ? puzzle : undefined}
          />
        </>
      ) : (
        <>
          <hemisphereLight args={['#e8e9ea', '#47494c', 2]} />
          <directionalLight position={[3, 7, 4]} intensity={2.2} />
          <pointLight position={[-3, 2.6, -4]} color="#f1f2f3" intensity={8} />
        </>
      )}
      <Physics timeStep={PHYSICS_STEP} interpolate gravity={[0, -9.81, 0]}>
        <level.Room />
        <level.Puzzle runtimeRef={puzzle} />
        <Player spawn={level.spawn} loop={loop} puzzle={puzzle} />
        <Echo loop={loop} />
      </Physics>
    </EnvironmentContext>
  )
}
