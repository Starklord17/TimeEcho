# Empty Room · First Pulse

Empty Room introduces the 15-second loop with one plate and one memory.
The left wall triangle repeats the plate symbol. Two floor chevrons point
left from spawn. Amber rails lead through the door to the exit. The room
uses the dark floor, pale panels and recessed light strips of Relay Dusk 2.

## Interaction

The 35 bars on the right form three interleaved meshes. All use the same
local centre at (3.64, 1.85, −2.69) metres. Time Echo scales the meshes
vertically using simulation time. Pausing freezes the signal. A new cycle
returns it to the initial phase. The waveform and the centre of the triangle
respond to the same plate state as the existing indicators.

| Plate      | Waveform       | Door                                 |
| ---------- | -------------- | ------------------------------------ |
| Empty      | Low cyan pulse | Closes unless the player is crossing |
| Player     | Amber          | Opens                                |
| Echo alone | Mint           | Opens                                |

Player colour takes precedence during simultaneous occupancy. No extra
charge timer is introduced. Rapier still owns the floor, walls, divider
and sensors. The game controls the door, title hints and plate. The seven
existing light fixtures use a cooler entrance and a warm exit. Missing
geometry or a rejected waveform pivot retains the procedural room.

## Asset and regeneration

The shipped file is `public/models/environment/empty-room.glb`. The game
and CI need no installed generator. The shared offline helper in
`scripts/lumen/room.mjs` converts Three coordinates to Bob coordinates
(X, −Z, Y) and writes a Lumen profile and material groups. The room recipe
reads the checked-in Blender layout. Use Lumen Engine v0.1.0 and Bob 0.1.0
for regeneration. Set `LUMEN` and `BOB` to absolute executable paths and
choose a fresh directory under the ignored `output/` folder.

```sh
export BOB
mkdir -p output
room=output/empty-review
node scripts/lumen/empty-room.mjs "$room"
"$LUMEN" build "$room/room.toml" --out "$room/build"
"$LUMEN" validate "$room/build/scene.glb" --manifest "$room/build/manifest.json" --profile "$room/room.toml"
cmp "$room/build/scene.glb" public/models/environment/empty-room.glb
```

Two independent generations produced identical GLBs and manifests. The
asset contains 375 boxes, 10 meshes, 8,952 vertices and 4,500 triangles
within a 6,000-triangle profile. It weighs 251,964 bytes. The SHA-256 is
`28a759bef267cf8ae6ad27610fe234b50cea7f7c4137d3c399a26f4b1f8d1659`.
Review future replacements together with the digest in
`scripts/production-models.mjs`. The Blender reference exporter writes
`output/empty-room-blender-reference.glb` separately.

## Verification

Run `pnpm test` and `pnpm build:check`. Tests cover waveform pivots,
actor colour, simulation time, reset, near-plane clearance, the opening
and door pocket at maximum amplitude. The side strips, frames and
vertical seams are recessed. At eye height the geometry test reserves
14 cm beyond the outermost player centre on both sides, including space
for oblique views. This is a geometry check independent of screen size.

Run `python3 assets/blender/test_export_environment.py` to check the
export report without Blender. The test uses a temporary production file
and verifies that only the new reference path and byte count are reported.
A local Blender 5.2.4 export with `--level empty-room` reported 413,776
bytes for the reference and left the Lumen GLB unchanged.

In a local production preview at 1280 × 720, walk left and forward onto
the plate, record a restart with R and wait for the echo to open the door.
Walk straight through to reach the exit. Chrome completed this route on
cycle two and unlocked Split Signal. Blocking the room GLB separately
confirmed fallback and the active recording HUD.

### [Shared victory room](README.md#victory-rooms)

The cyan and amber bands frame the full-size dial. The display stays visible if the door closes behind the player.
