# Split Signal · Counterpoint

Split Signal keeps the pale panels, dark tiled floor and recessed lighting of
Dusk 2 and First Pulse. Two separate paths share one opening. The left wing
uses a cyan triangle and the right wing a violet circle. The shapes repeat
on the divider signs, plates and wall panels so players can follow a lane
without relying on colour. Floor chevrons mark the fork at spawn.

## Interaction

- Idle channels pulse in opposite phases using simulation time. A player
  turns the occupied channel amber and an echo turns it mint. Player colour
  takes precedence when both stand on the same plate.
- Each station has a pair of vertical gauges matching the two at the gate.
  All six share one mesh and grow upwards from a pivot at (0, 0.42, −6) m.
  They show the same fraction as the horizontal bar beside the door.
- The controller requires 120 consecutive ticks with a player and an echo
  on opposite plates. Interrupted charge clears immediately. Full gauges
  turn mint and remain full until the cycle resets, even after both leave.
- Rapier retains the original collision boxes, sensors and door motion.
  The cycle lasts 20 seconds with one echo. Neither the model nor the
  animation owns gameplay state.

The runtime validates the three dynamic meshes before displaying the room.
A missing asset, missing channel or misplaced gauge pivot preserves the
procedural room and its original signal and bar placements. [Convergence](CONVERGENCE.md)
shares the gallery shell and station component with its own three dials.

## Offline generation

The game loads `public/models/environment/split-signal.glb`. Set `LUMEN`
and `BOB` to absolute paths for Lumen Engine v0.1.0 and Bob 0.1.0.
Run from the repository root with a fresh output directory.

```sh
export BOB
mkdir -p output
room=output/split-review
node scripts/lumen/split-signal.mjs "$room"
"$LUMEN" build "$room/room.toml" --out "$room/build"
"$LUMEN" validate "$room/build/scene.glb" --manifest "$room/build/manifest.json" --profile "$room/room.toml"
cmp "$room/build/scene.glb" public/models/environment/split-signal.glb
```

The recipe uses the shared room adapter and the checked-in environment layout.
Two independent builds produced identical GLBs and manifests. The model has
704 boxes, 11 meshes, 16,848 vertices and 8,448 triangles within a 9,000
triangle budget. It weighs 466,012 bytes. The approved SHA-256 in
`scripts/production-models.mjs` is
`f99a185c0c5bad0380d03b422ca1b7593c81ed7257f73d3fe9d83069721f9f57`.

Blender exports the previous reference to
`output/split-signal-blender-reference.glb`. A Blender 5.2.4 export with
`--level split-signal` produced 659,040 bytes and preserved the runtime GLB.

## Verification

Run the [project checks](README.md#validation) including
`python3 assets/blender/test_export_environment.py`. Tests cover the channel
contract, actor colours, gauge geometry, reset, clearance in the three
corridors and cross aisles, door travel and production model substitution.

### Entrance framing

The triangle and circle are mounted on the front of the dividers at
X = ±2 m, Y = 1.51 m. The symbols extend to Z = 4.154 m, inside the
4.16 m camera clearance limit. The entrance test projects the shipped glyphs
from spawn and checks side margins and occlusion in eight viewports.
With one memory the HUD ends at 173 px in windows below 540 px high
and at 229 px in taller windows. The test reserves another 6 px below it.
See the [shared browser regression](CONVERGENCE.md#compact-cycle-hud)
for the two gallery layouts and the height breakpoint.

### Gameplay check

In a local production preview at 1280 × 720, enable Free level access,
select Split Signal and enter. Walk left, then forward to the triangle.
Wait three seconds and press R. Take the right wing to the circle.
Check the white gauges rising and turning mint, move forward past the
partition, turn toward the centre and go through the gate. Chrome completed
this route on cycle two. Blocking the room GLB in a separate run confirmed
the fallback room, signals and HUD.

### [Shared victory room](README.md#victory-rooms)

Cyan and violet continue the two channels. The shorter gallery uses an 86% dial to keep the frame in view.
