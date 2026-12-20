# Time Echo

Time Echo is a browser-based first-person temporal puzzle game. Every cycle records
the player's movement, then replays saved runs as Echoes that can activate room
sensors. The current build contains five connected puzzle levels and a
Blender-authored Echo character. Unlocked levels can be replayed during the current session;
reloading the page resets progress.

## Requirements

- Node.js 22.12 or newer
- pnpm 10.33.2
- A desktop browser with WebGL support

## Getting started

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite.

## Controls

- **Enter / continue:** start or resume the game and request pointer lock.
- **WASD:** move.
- **Mouse or arrow keys:** look around.
- **R:** finish the current recording and start the next cycle.
- **Escape:** pause and release the mouse.
- **M:** mute or unmute audio. Music and effects volumes are separate controls
  in the pause screen and persist between visits.
- **Drag mode:** if pointer lock is unavailable, hold the primary mouse button
  and drag to look around.

## Stack

- React 19 and TypeScript
- Vite
- Three.js with React Three Fiber and Drei
- Rapier through React Three Rapier
- Zustand
- Vitest, ESLint, and Prettier

Exact dependency versions are recorded in `pnpm-lock.yaml`.

## Architecture

Source code is organized by responsibility under `src/`:

- `app/`: application composition and the top-level error boundary.
- `game/`: the Three.js canvas, lighting, physics world, and scene composition.
- `levels/`: level registry, room geometry, cycle durations, memory limits, and spawns.
- `player/`: first-person movement, the kinematic capsule, and physical resets.
- `input/`: keyboard, pointer lock, arrow-key look, and drag fallback.
- `puzzle/`: puzzle rules, Rapier sensors, the pressure plate, and the door.
- `echo/`: replay sampling, playback timing, and the Echo visual.
- `recording/`: immutable run capture and JSON export.
- `time-loop/`: fixed-step cycle timing and reset transitions.
- `state/`: low-frequency UI and session state.
- `ui/`: the HTML overlay, controls, and cycle status.
- `audio/`: original music and effects, event detection, and Web Audio playback.

Per-frame transforms stay in Three.js and Rapier instead of React state. Echoes
have no physical colliders; puzzle controllers query sampled replay positions.
Empty Room and Split Signal retain one recording; Convergence and Reversal retain the latest
two in FIFO order. Recordings keep the JSON v1 format and are sampled at 60 Hz.
Each Echo has independent animation and materials, driven by a shared playback clock.

The interface loads before the asynchronous 3D scene. Three.js and Rapier are
separate cacheable chunks. This reduces the code needed to display the interface;
the complete game still downloads both engines. `pnpm build:check` checks the
production import graph and JavaScript size budgets.
Audio starts only after **Enter / continue**. Run `python3 scripts/generate-audio.py`
to regenerate the original WAV assets; `pnpm build:check` also checks their
per-level download budget. Audio loading errors do not prevent gameplay.

### Victory rooms

All five final doors lead to the same segmented clock, pulsing hourglass and
gold outline around the 2 × 1.4 m exit sensor. The objective clears while the
door is open. Controls remain at the bottom. Sensors, collisions, recordings
and completion rules are unchanged.

`src/levels/victory.mjs` defines the pieces. Reversal bakes them into its
Lumen GLB. After editing the recipe, regenerate and validate that model as
described in [Reversal](REVERSAL.md). The other four maps use the same recipe
over their existing GLBs. `VictoryDisplay` batches 134 boxes (1,608 additional
triangles) in one instanced draw while the door lifts or the camera is beyond
it. This is a runtime cost outside the static model budgets. There are no
extra asset requests. A missing or rejected model retains the procedural exit.

Run `pnpm test src/levels/victoryDisplay.test.ts src/levels/backflow.test.ts src/ui/GameOverlay.test.tsx`
to check visibility against the shipped models, floor markings, animation and
HUD. In Free access, solve each map and pause at the threshold before walking
onto the arrows. Check the moving mint segments and the completion screen.

Chrome at 1280 × 720 completed the updated exits on cycle two for Empty Room
and Split Signal, cycle three for Convergence and cycle four for Reversal
and Relay. Serving the previous Reversal GLB in place of the new one also
confirmed the fallback warning in Chrome.

## Validation

[TimeEcho validation](.github/workflows/ci.yml) runs on branch pushes and pull requests.
It uses Ubuntu 24.04, Node.js 22.x and the pnpm version in `package.json`.
To reproduce the checks from a clean checkout, run these commands in order.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
python3 assets/blender/test_export_environment.py
pnpm lint
pnpm build:check
```

The export report test uses the Python 3 standard library and a simulated Blender API.
The last step builds the game and checks the production import graph, size
budgets and approved GLBs. It also checks that the development Relay selector
is absent. The workflow has read-only repository access and does not deploy.

[Empty Room · First Pulse](EMPTY_ROOM.md) uses a responsive waveform and a triangular plate signal. Its Lumen recipe, asset checks and reproduction steps are documented with the level.

[Split Signal · Counterpoint](SPLIT_SIGNAL.md) pairs a cyan triangle with a violet circle. Both stations and the gate show the same live charge.

[Convergence · Triad](CONVERGENCE.md) shows all three stations and their shared charge from each plate. Its segmented rings align when the player and both echoes synchronize.

[Reversal · Backflow](REVERSAL.md) uses three moving hourglasses and a reversible pulse to link the two remote stations across four chambers.

Relay ships with [animated Dusk 2](RELAY.md#dusk-2-architecture) by default. Select Relay without a query string. No Lumen installation or private recipes are needed to build or play.

The default suite covers the shipped room, [Relay HUD resets](RELAY.md#relay-status-and-camera-clearance), rotor validation and camera clearance during door travel.
The optional [Relay pilot checks](RELAY.md#h7--local-lumen-pilot) require private GLBs
and are skipped in CI. Run `CHECK_RELAY_PILOT=1 pnpm test` with Classic and
Neon, or `CHECK_RELAY_DUSK=1 pnpm test` to also compare the private
[Dusk](RELAY.md#dusk-material-review) export. Dusk 2 runs in both suites and in CI.
Use `pnpm format:check` for a separate formatting check and `pnpm preview` to
inspect the production build locally.

## Blender assets

Editable sources, export scripts, runtime destinations, and asset contracts are
documented in [assets/blender/README.md](assets/blender/README.md). The Echo uses a
GLB model with a procedural fallback. Rooms, doors and pressure plates also load
GLBs asynchronously and retain procedural visuals if loading or validation
fails. Collision geometry remains defined independently in the application.
