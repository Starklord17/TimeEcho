# Convergence · Triad

The third station turns the central passage into a playable lane.
Copper arches, pale panels and dark tiles carry the laboratory design
through all three galleries. Cyan leads to the west triangle, rose to
the east circle and gold to the central diamond. The divider signs are
mounted below the memory list.

## Three stations, one charge

Each dial shows the triangle, diamond and circle in physical order.
The controller stores them in west, east, centre order. Keep the mapping
in `TriadEffects.tsx` when changing the readouts. Occupied symbols grow
and turn amber for the player or mint for an echo. The player takes
precedence if both occupy the same plate.

The three segmented rings use the simulation clock. Their angular offsets
converge as the horizontal bars fill. The existing Convergence controller
requires three distinct actors on separate plates for 120 consecutive
ticks. Breaking contact before completion clears progress. At full charge
the rings turn mint. The central readout follows the door and contracts
during the first 0.85 m of travel to clear the lintel. The side readouts
stay visible. A reset restores the central display.

Time Echo still owns physics, the 20-second cycle, two recordings, sensors,
door travel and exit. An unavailable room or rejected mesh contract keeps
the procedural room, signals and original progress bar.

## Asset generation

The shipped model is `public/models/environment/convergence.glb`.
The offline recipe uses the shared gallery shell in
`scripts/lumen/gallery.mjs` and the checked-in environment layout.
Regenerating Split Signal with the shared helper reproduced its approved
GLB byte for byte. The game and CI do not need Lumen or Bob installed.

Set `LUMEN` and `BOB` to absolute paths for Lumen Engine v0.1.0 and
Bob 0.1.0. Run from the repository root with a fresh output directory.

```sh
export BOB
mkdir -p output
room=output/triad-review
node scripts/lumen/convergence.mjs "$room"
"$LUMEN" build "$room/room.toml" --out "$room/build"
"$LUMEN" validate "$room/build/scene.glb" --manifest "$room/build/manifest.json" --profile "$room/room.toml"
cmp "$room/build/scene.glb" public/models/environment/convergence.glb
```

Two independent builds produced identical GLBs and manifests. The model
contains 745 boxes, 13 meshes, 17,864 vertices and 8,940 triangles within
an 11,000-triangle budget. The 495,400-byte GLB has SHA-256
`17df242be057111b176736035ca9667df69179bd2ef2f83fdae93f0c5f28d0ad`.
Review future replacements alongside `scripts/production-models.mjs`.
Blender 5.2.4 exported a separate 661,608-byte reference to
`output/convergence-blender-reference.glb` and preserved the shipped model.

## Verification

Run the [project checks](README.md#validation). The tests exercise
all three player assignments, colour, pause, interrupted charge, door
clearance, reset, invalid pivots and production model substitution.
The two galleries share tests for camera clearance and sign visibility
at 768 × 432, 800 × 450, 958 × 539, 960 × 540, 900 × 720, 1024 × 768,
1280 × 720 and 1440 × 900.

For a local gameplay check, enable Free level access and select Convergence.
Walk left and forward to the triangle, stay for three seconds and press R.
Repeat on the right at the circle. Walk straight to the diamond on the
third cycle. Check both echo indicators, wait for the bar to fill and cross
the gate. Repeat with the GLB request blocked to inspect the fallback.

Chrome completed this route on cycle three with 11 seconds left in the
production preview. A separate blocked request confirmed the original
fallback room and progress display.

### Compact cycle HUD

At 800 × 450 and 768 × 432 the oldest memory hint overlapped the rose
circle at spawn on cycle three. Below 540 CSS pixels of viewport height,
Convergence and Split Signal move the cycle display up and reduce row
spacing. Text sizes, memory rows and models stay unchanged.

| Room with all memories | HUD bottom below 540 px | HUD bottom at 540 px and above |
| ---------------------- | ----------------------: | -----------------------------: |
| Convergence            |                  187 px |                         247 px |
| Split Signal           |                  173 px |                         229 px |

Vitest projects the actual GLB symbols and requires a further 6 px gap.
For the complementary browser regression, start a local production preview
with `pnpm build:check` and `pnpm preview`. With Playwright CLI and Chrome
installed, run the following from the project root using the preview URL.

```sh
playwright-cli -s=gallery open http://localhost:4173/ --browser chrome
playwright-cli -s=gallery run-code --filename=scripts/check-gallery-hud.js
playwright-cli -s=gallery close
```

This optional check records real cycles in both rooms, waits for the
oldest memory hint and measures the HUD against the header and the limits
above at 768 × 432, 800 × 450, 958 × 539, 960 × 540 and 1280 × 720.

### [Shared victory room](README.md#victory-rooms)

Cyan and pink flank the hourglass. The shorter gallery uses an 86% dial to keep the frame in view.
