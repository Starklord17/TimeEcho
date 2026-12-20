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

## Victory chamber

Beyond the last gate, two rows of lights lead to a gold outline matching
the 2 × 1.4 m exit sensor. A segmented dial surrounds the final hourglass.
Its illuminated segments, the sand and the floor guides reuse the four
pulse materials. They turn mint when the link latches and reset with the
cycle. The room adds no new clock, collider or material group. If the GLB
is unavailable, the procedural exit pad and wall marker remain visible.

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
uses 985 boxes, 22 meshes, 23,408 vertices and 11,820 triangles within a
12,000-triangle generation budget. The GLB weighs 654,700 bytes, up 66.9%
from 392,184 bytes for the earlier Blender room. Separate meshes allow
independent gate motion, four station colours and four pulse phases.
Review future replacements with the SHA-256 in `scripts/production-models.mjs`.

```text
355b911a65128427d70be104d7fc36cc30ed279c4bd27f4c97a9267152090791
```

The selective Blender export retains the local Form approval check.
Blender 5.2.4 wrote `output/reversal-blender-reference.glb` and preserved
the shipped Lumen model.

## Verification

Run the [project checks](README.md#validation). Automated checks cover
gate and window openings, moving panel clearance, closure guards, signal
direction, latching, reset, pivot validation and the production digest.
The objective hint disappears while the player stands on either remote
plate. It returns on leaving until the exit unlocks, then stays hidden
to keep the floor arrows clear until reset. Echo occupancy alone does
not hide the hint before unlock.
The controls and status stay at the bottom of the screen throughout play.
The reset prompt highlights in place. Both consoles use a fixed meter
below the symbols, independent of player and echo occupancy.

The HUD test uses Rapier sensors and renders the overlay. Projection
checks reserve the bottom 60 px for controls with a level camera at both
consoles, including offsets of 56.7 cm and 60 cm toward the panel.
At closer range, look down to frame the meter. The browser check compares
the footer position before, during and after stepping onto the near
hexagon at five sizes from 768 × 432 to 1440 × 900.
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

### [Shared victory room](README.md#victory-rooms)

The Lumen recipe embeds the shared design in the GLB. If a cached model has only the previous gold wall trim, validation rejects it and keeps the procedural exit visible.
