# Reversal · Backflow

A blue rail marks the two support gates on the left. A coral track links
the remote hexagon near spawn to the diamond in the third chamber.
Four observation windows let players follow echoes beyond closed doors.
Their Rapier colliders remain solid.

## Reading the route

- One, two and three notches identify the gates. An hourglass contracts
  and rises with each door. Light strips on both sides show actual lift,
  including a partial stop when a player blocks closure.
- Player occupancy turns a station amber. Echo occupancy turns it mint.
  The far diamond reverses the direction of the pulse along the floor
  and ceiling. It travels towards the entrance in blue.
- The two remote consoles and the exit wall share one progress value.
  The bars fill when different actors hold the diamond and hexagon for
  120 consecutive simulation ticks. Interrupted charge resets. Once
  latched, the signal turns mint and travels towards the exit.
- The first two gates still depend on their own plates. The exit can
  unlock while the first gate is closed. The player needs an echo to
  return to the first plate.

The room keeps the 45-second cycle, the two latest recordings, the
existing door and plate assets, and all collision boxes. Time Echo drives
the visuals from the simulation clock and the controller. Missing geometry
or a rejected pivot preserves the procedural room and original indicators.

## Rebuilding the model

The game loads `public/models/environment/reversal.glb`. To regenerate
the model locally, set `LUMEN` and `BOB` to absolute executable paths for
Lumen Engine v0.1.0 and Bob 0.1.0. Run from the repository root with a
fresh directory. Neither executable is needed to build or play the game.

```sh
export BOB
mkdir -p output
room=output/backflow-review
node scripts/lumen/reversal.mjs "$room"
"$LUMEN" build "$room/room.toml" --out "$room/build"
"$LUMEN" validate "$room/build/scene.glb" --manifest "$room/build/manifest.json" --profile "$room/room.toml"
cmp "$room/build/scene.glb" public/models/environment/reversal.glb
```

Two independent builds produced identical GLBs and manifests. Backflow
uses 841 boxes, 22 meshes, 19,968 vertices and 10,092 triangles within a
12,000-triangle generation budget. The GLB weighs 561,784 bytes, up 43.2%
from 392,184 bytes for the earlier Blender room. Separate meshes allow
independent gate motion, four station colours and four pulse phases.
Review future replacements with the SHA-256 in `scripts/production-models.mjs`.

```text
b4be41fdb8dfa6e5e03f6b92583b54cb0a852f65eb449da772a937502ddd7393
```

The selective Blender export retains the local Form approval check.
Blender 5.2.4 wrote `output/reversal-blender-reference.glb` and preserved
the shipped Lumen model.

## Verification

Run the [project checks](README.md#validation). Automated checks cover
gate and window openings, moving panel clearance, closure guards, signal
direction, latching, reset, pivot validation and the production digest.
The objective hint disappears while the player stands on either remote
plate and returns on leaving or resetting. Echoes alone do not hide it.
During active play on a remote plate, the controls and status move below
the header, leaving the lower half clear for the meter. The crosshair
and reset prompt remain visible. Pausing restores the normal footer.

The HUD test uses Rapier sensors and renders the overlay. Projection
checks cover both consoles from the centre and offsets up to 60 cm in
either direction, including 56.7 cm towards the console where the old
footer crossed the fill. At closer range, look down to frame the meter.
The browser check walks onto the near hexagon, measures the footer
against the header, cycle and room label at five sizes from 768 × 432 to
1440 × 900, then steps off to verify that controls return to the bottom.
With a production preview running on port 4173, run

```sh
playwright-cli -s=backflow open http://localhost:4173/ --browser chrome
playwright-cli -s=backflow run-code --filename=scripts/check-reversal-hud.js
playwright-cli -s=backflow close
```

For a manual check, enable Free level access and select Reversal.

1. Stand on the first left plate and reset with R.
2. Pass through the first gate, stand on the next left plate and reset.
3. Cross both gates and hold the far right diamond for at least four
   seconds. Return to the first left plate before resetting.
4. Hold the near right hexagon until the bar fills. Wait for the returning
   echo to open the first gate and walk through all three to the exit.

Chrome completed the production preview in cycle four with 18 seconds
remaining. Blocking the GLB in a separate run restored the fallback.
