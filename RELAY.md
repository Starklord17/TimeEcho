# Relay — level 5

Relay has a 60-second cycle and three FIFO memories. Four distinct actors must hold A1–A4 for 120 active physics ticks (2 seconds), then B1–B4 for 180 ticks (3 seconds). Losing occupancy resets only the current charge. Completed A survives until the next cycle. The final door latches open; only the player reaching the exit completes the level.

## Official room · animated Dusk 2

The game loads `public/models/environment/relay.glb` by default in development
and production. Choose Relay in free mode or unlock it after Reversal. No query
string or local exports are required. The previous `?relayArt=dusk2` link now
resolves to the same default. Production ignores all art selectors.

The approved file comes from Lumen Engine v0.1.0 using the corrected H7
geometry, Dusk palette and [rotor recipe](#local-reproduction). Only the final
GLB is distributed. The 538 Blender parts are retained as reference geometry.
CI verifies all 4,304 original corners, PBR factors, rotors, camera clearance,
door aperture, exact asset digest and the eight-file production inventory.
For rollback, revert the integration as a unit to restore the prior loader,
effects, asset and digest together. The pre-integration revision is `a00c211`.

### Production smoke test

Run `pnpm build:check` and `pnpm preview`. Open the preview root, enable
free level access and choose Relay. Chrome at 1280 × 720 requested only the
762,996-byte public Relay model for the room. Three keyboard recordings
completed both banks and the player crossed the open door on cycle four.
A second run with `?relayArt=neon` still requested the official model.
Blocking that request activated the procedural room and retained the HUD.

## Original implementation stages

1. **Echo support:** ReplayCollection samples all supplied memories with reused vectors. The store remains responsible for per-level limits. The oldest visual echo fades when the current level's capacity is full.
2. **Rules:** RelayController implements PHASE_A → PHASE_B → EXIT_OPEN, distinct-actor matching, zero-step refresh, reset and collider cleanup.
3. **Playable prototype:** relayLayout defines the 20 × 32 interior, eight plates and exit partition. RelayRoom preserves independent physics and procedural fallback. RelayPuzzle displays plate IDs, phase and charge.
4. **Integration:** Relay follows Reversal in progression; free mode allows immediate entry without unlocking progress. Replay clears memories. The HUD displays three memories. Music reuses Convergence.
5. **Art:** The original Relay used the established Reversal vocabulary: ceramic wall panels, modular floor and ceiling, graphite reveals, ventilation slots, service panels, sector bands, station borders and emissive suspended luminaires. The editable Blender scene contains 538 modular parts; the original GLB joined them into seven material meshes (6,456 triangles, 459,772 bytes). The visual floor substrate is recessed below the tiles to prevent coplanar flicker. Gameplay colliders and routes are unchanged.
6. **Verification:** Native Blender 4.5.9 export passes geometry/material checks for all authored corners, shared PBR values, room dimensions and unobstructed exit door travel. The source `.blend` retains individual parts for editing. `relay-inspection.json` records the Blender version, hierarchy, triangle count and material-node checks. gltf-transform inspection confirms seven meshes/materials and no textures or animations. No texture conversion is needed; Draco is omitted to preserve the existing decoder-free loader. Visual verification was performed in the actual Three.js game, not Babylon Sandbox.

## Reproducible solution

In each of the first three cycles, walk to A1, A2 or A3 respectively, wait until elapsed time 17 seconds, then walk to the matching B plate and wait until elapsed time 36 seconds. Press R to record/reset. In cycle four, occupy A4 alongside the three echoes, then B4, and cross the exit after the second charge completes.

The automated route uses real PlayerController movement, Rapier collision, Recorder and ReplayCollection. It waits until elapsed time 10 seconds before traveling to A4 and 26 seconds before traveling to B4. It tests offsets of -1, 0 and +1 second for those departure times. All three variants reach the exit before 50 seconds, with more than 10 seconds remaining. The timing windows are example instructions, not hard-coded controller deadlines.

## Historical verification of the Blender room

- 129 tests pass across 25 files, including four-cycle physical solutions, partial charges, phase ordering, stationary-echo failure, FIFO, Replay, progression and collider cleanup.
- TypeScript passes; lint has no errors and three existing warnings in docs/phase-11-review/colliders.tsx.
- Production build and build:check pass: initial JS approximately 203 kB; total gzip approximately 1.19 MB. Audio remains under 1.5 MB per level.
- Browser: Relay selectable in free mode; MEMORIES 0 / 3 and 3 / 3; three visible echoes; switch back to progression; victory UI and Replay; procedural fallback after deliberately aborting relay.glb.
- Victory UI was exercised using the development store. Actual puzzle completion is covered separately by the physical route tests, not claimed as a manually played browser solution.
- Short local rendering comparison (180 animation frames, first 30 excluded): Reversal with two echoes averaged 16.666 ms/frame, Relay with three averaged 16.667 ms/frame; both maximum 16.8 ms. This is a bounded local smoke test, not a cross-device performance guarantee.
- Browser console: existing favicon 404 and Three/Rapier deprecation warnings; deliberate missing-GLB test adds its expected load warning.

## Commands

```sh
pnpm test
pnpm typecheck
pnpm lint
pnpm build:check
# Regenerate the shared art specification before native export:
node scripts/build-relay-art.mjs --spec-only
# Optional reference only, writes output/relay-three-reference.glb
node scripts/build-relay-art.mjs
# Blender reference only, writes output/relay-blender-reference.glb
blender --background --python assets/blender/build_relay.py
```

The deterministic Three.js exporter also writes relay-art.json, used by the Blender script. Both derive collision structure from environment-layout.json. GLB bounds and triangle budget are validated by environmentAsset.test.ts. No existing level assets are regenerated.

## Detailed environment review

The detailed GLB was reviewed in-game from spawn, including plate IDs, A/B phase signage, the exit and the full floor/ceiling grid. A detected floor z-fighting issue was corrected by separating the substrate from the tile surfaces. No gameplay files or prior level assets were changed for this art pass. The earlier frame-timing measurements above apply to the initial prototype, not this detailed asset.

## H7 · Local Lumen pilot

Keep the shipped room as the default. For a local comparison, place the corrected H7 Classic and Neon scene exports in `output/relay-pilot/classic.glb` and `output/relay-pilot/neon.glb`. Keep them outside `public/` and Git. No engine checkout or generator is required to run the game.

1. Run `pnpm dev --host 127.0.0.1` and open the printed address. Enable free level selection and choose Relay.
2. Repeat with `?relayArt=v3` for Classic and `?relayArt=neon` for Neon. Reload without the query to revert. Unknown or repeated selectors, other rooms and production use the usual assets. A failed or rejected pilot load keeps the procedural room.
3. Run `CHECK_RELAY_PILOT=1 pnpm test` with both files present. Regular tests skip private asset checks. Run `pnpm build:check` to check the production graph and reject pilot files or selector code in the build.

The optional checks use the game loader and bounds validator, compare seven mesh pivots and material factors, match 4,304 original box corners by material, count 12,784 triangles for H7 and cast 25 rays through the opening. The two H7 exports remain static. The eight sensors, moving door, collision boxes and puzzle timing stay under game control.

### Relay status and camera clearance

All Relay variants use a single HUD indicator in the room label slot during
play. It shows the active bank, hold time, integer charge and final exit state.
The eight plate labels stay in the room. The two wall bars still follow the
controller directly. The indicator disappears on pause and completion.

For a visual regression check, record three echoes and stand on B3 facing
the door. Check partial charge, opening and reset. Verify the indicator stays
below the header and left of the timer with all three memories displayed.
Chrome checks covered 1280×720, 1024×600, 700×480, 390×844 and 320×568.

### Dusk material review

Dusk uses Lumen Engine v0.1.0 and the corrected H7 geometry. It softens the
ceiling highlights, keeps the floor darker than the plates and reserves the
brightest warm accents for the game indicators. Use the same camera and
lighting as Neon to compare the two.

- Place the private export in `output/relay-pilot/dusk.glb` alongside Classic
  and Neon. Open `?relayArt=dusk` in development and select Relay in free mode.
  Remove the query and reload to restore the shipped room.
- Run `CHECK_RELAY_DUSK=1 pnpm test` with all four exports, including Dusk 2. This also checks
  that Dusk matches Neon byte for byte in the binary chunk and that only the
  base color, metalness, roughness and emission factors change in the JSON.
- To regenerate, use a private copy of the Neon recipe with the seven
  `duskFactors` rows in `src/levels/relayArt.test.ts` (linear base RGB,
  metallic, roughness, linear emissive RGB, unit strength). Keep alpha at one.
  Build and validate with the matching manifest and profile.
  Expected GLB SHA-256 is `494aa68aad92963aebe18cc5a6ebc5c9999e729061642935ad6460c15341e1ad`.

A local Chrome check at 1280 × 720 used stationary test recordings to verify
both charge bars, the open exit and reset. A separate keyboard run recorded
three echoes, opened the exit and completed Relay on cycle four. This comparison describes the earlier Dusk material study.

### Dusk 2 architecture

Select Relay in free mode without a query. In development, compare with `?relayArt=dusk`
from the same camera. Two rotating bands of 24 segments frame the existing
rings. Twelve wall bays add a light housing, diffuser, angled plinth and floor
guide each. The same six fixtures use cool light at the entrance and warm
light beyond the midpoint. The game still controls the charge bars and door.

#### Motion and activation

The production model replaces the seven-mesh Blender room. The GLB contains seven room meshes and
four independently pivoted meshes, with a cyan band and four markers per
rotor. Lumen supplies geometry and pivots. Time Echo animates the objects at
runtime without GLB clips or additional colliders.

- Phase A charges the left rotor in cyan over two seconds. Phase B charges
  the right rotor in amber over three seconds. Each makes a full turn while
  charging. Four floor traces per phase advance in proportion to path length.
- The existing six fixtures brighten by sector. Losing the required plate
  assignments clears only the current charge. The first bank stays lit during B.
- The two rotors turn an extra quarter turn in opposite directions as the door
  rises. The illuminated sill tracks the panel. Green guides lead to the exit.
  The door retains its existing 0.4-second travel and collision logic.
- The effects read controller state each frame. They freeze on pause and
  clear on cycle reset. The default test suite covers phase changes, resets,
  travel and circuit continuity without private inputs.

The loader rejects the older static export, displaced rotor pivots and
shared rotor materials. A rejected model falls back to the procedural room.
The door lights sit 0.30 m in front of the door centre. Synthetic tests sweep
the jambs and moving sill against the same camera envelope as the room.

#### Local reproduction

To reproduce the private export, set `H7` to the directory with the original
Dusk recipe and corrected pipe, `NEW` to an unused private directory, and
`LUMEN` and `BOB` to the absolute paths of the trusted executables. Export
`BOB`. Run from the game root with Lumen v0.1.0. The script checks both source
hashes before generating the extended recipe. Keep inputs outside the web root.

```sh
node scripts/relay-dusk.mjs "$H7" "$NEW"
"$LUMEN" build "$NEW/dusk2.toml" --out "$NEW/build"
"$LUMEN" validate "$NEW/build/scene.glb" --manifest "$NEW/build/manifest.json" --profile "$NEW/dusk2.toml"
shasum -a 256 "$NEW/build/scene.glb"
```

Verify SHA-256 `bbc7b8c19c41da4060113effa84a218f430081cd751b8684cd1dca456f7f53ed`
against `public/models/environment/relay.glb`. Two clean generations
matched byte for byte for the GLB and manifest. The result has eleven meshes,
13,936 triangles and 762,996 bytes. Run `pnpm test` and `pnpm build:check` without any local pilot files. The optional `CHECK_RELAY_DUSK=1` suite additionally needs Classic, Neon and Dusk.

Chrome at 1280 × 720 on an M3 Pro completed Relay on cycle four with three
keyboard recordings. A separate check with stationary recordings confirmed
both progress bars, exit opening and reset. After one warm-up, three short
round trips per scenario gave the following local frame times. The three-echo
measurement used stationary recordings. Refresh limits prevent extrapolation
to slower devices.

| Variant                  | p95 ms, zero / three echoes | Median draw calls, zero / three |
| ------------------------ | --------------------------- | ------------------------------- |
| Dusk                     | 16.8 / 16.7                 | 54 / 150                        |
| Dusk 2 static (previous) | 16.7 / 16.7                 | 54 / 150                        |
| Dusk 2 animated          | 16.8 / 16.8                 | 58 / 154                        |

The benchmark route does not charge plates. During activation, traces and
door guidance share one additional instanced draw. The 13,936 triangle budget
above describes the GLB alone.

### Initial comparison with H6 geometry

Chrome 158 on Apple M3 Pro, Metal via ANGLE, Vite development server, 1280 × 720 at DPR 1. Walk forward for 900 ms and back for 900 ms from spawn. Warm up once and repeat three times, first with no echoes and then with three echoes after opening the door and returning to spawn. Use animation frame intervals and WebGL draw submissions across all passes. Triangle counts include geometry that can be occluded. Each cold GLB time is one local resource timing sample with browser caching disabled, excluding parsing and rendering.

Frame times in ms show median / p95 / worst run p95 / maximum. Draws and submitted triangles are medians per frame.

| Room     | Cold GLB (ms) |             0 echoes (ms) | Draws / tris |             3 echoes (ms) | Draws / tris |
| -------- | ------------: | ------------------------: | -----------: | ------------------------: | -----------: |
| Original |           9.4 | 16.7 / 17.7 / 17.7 / 17.8 |   54 / 8,388 | 16.7 / 17.6 / 17.6 / 17.7 | 154 / 26,910 |
| Classic  |          18.9 | 16.7 / 17.7 / 17.7 / 17.7 |  54 / 14,716 | 16.7 / 17.6 / 17.6 / 17.7 | 154 / 33,238 |
| Neon     |          20.0 | 16.7 / 17.7 / 17.7 / 17.8 |  54 / 14,716 | 16.7 / 16.8 / 17.1 / 17.6 | 154 / 33,238 |

The keyboard route records three lanes with R, joins the fourth lane, holds A then B, and crosses the open door. A mistimed original run missed two plates and was excluded before sampling. Aborting the Neon request kept movement and recording available in the procedural room. An unknown selector requested the original GLB. The spawn HUD and plate labels remained readable on the center route. Neon gives the lane markings more contrast, but its bright trim competes with the puzzle colors.

All three rooms completed the keyboard route. Both pilots stayed within the provisional 10% p95 margin. These refresh-limited measurements predate the clearance fix. Local captures and raw samples stay under `output/playwright/h7/`.

### H7 clearance correction and regression checks

The old ribs reached 0.49 m into the room and blocked the center of the view when walking along the wall. Review found a similar issue at the front partition. The corrected source moves the 14 posts and light strips 0.27 m toward the walls and their diagonal supports 0.155 m outward. The partition details use half the depth around the backing panel at z = −11.765 m. This preserves the original 538 pieces, door opening, material groups, triangle count and collision boxes.

Both H6 variants failed the new test before the fix. For each corrected room, the test intersects every indexed triangle with a box spanning the main room at eye height, with a 0.10 m vertical margin and a 0.05 m near plane allowance. The doorway rays remain separate. Default tests use the shipped room and synthetic obstructions. Nested meshes fail the seven-group check. Production checks compare the eight approved GLB paths and their contents with public files and pin the original Relay SHA-256. Review that digest in `scripts/production-models.mjs` when intentionally replacing the shipped room.

In Chrome, walk against each wall from spawn and advance past z = 10 m. Approach the partition at x ≈ 4.7 m. The corrected variants reached x ≈ ±9.69 m and z ≈ −11.54 m with no camera penetration. Sampled relief now peaks at 0.22 m on the sides and approximately 0.213 m on the partition. Keep the original as default pending visual approval.

In a clean checkout at H7, the [CI commands](README.md#validation) passed 132 tests and skipped four private asset checks. The local workspace also included three untracked route tests, giving 135 passes by default and 139 with both pilot assets enabled. Lint retained three existing warnings in local review files. The production check passed at 203.02 kB initial and 1,189.87 kB total gzip, with the existing chunk size warning. The four original room and door GLB and Blender file hashes matched the baseline.

### Wall charge verification after the clearance fix

In Chrome, the original and both corrected rooms were checked with prepared Recorder runs and the live Relay controller. One echo lit its plate while the wall bars stayed at 0%. With three echoes and the player on distinct plates, the cyan bars filled over two seconds. A stayed complete while the amber bars filled over three seconds. The door opened and restarting returned A to 0%. Rays from the outer plates to all four bars found no obstruction from the static room in any variant.

### [Shared victory room](README.md#victory-rooms)

Cyan and amber frame the full-size dial. The mint guides stop before the gold border so they do not cross the target.
