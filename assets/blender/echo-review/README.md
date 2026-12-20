# Echo inspection assets

Run `pnpm dev` and open `/echo-review.html` for the puzzle fixture and the
side-by-side Idle/Walk comparison. Controls include pause, restart, animation time,
look orientation, light/dark backgrounds and procedural comparison.

## Visual references

The 33 images cover the animated character and the final collar revision.

| Files                        | Count | Purpose                                                          |
| ---------------------------- | ----: | ---------------------------------------------------------------- |
| `glasses-{light,dark}-*.png` |     8 | Front, three-quarter, profile and back views on both backgrounds |
| `walk-three-quarter.png`     |     1 | Walk pose                                                        |
| `runtime-motion-*.png`       |     7 | Browser playback, lighting, plate interaction and fallback       |
| `neck-sealed-*.png`          |    12 | Blender close-ups during Idle, Walk and head turns               |
| `runtime-neck-v2-*.png`      |     5 | Browser comparison before and after the final collar adjustment  |

Use **Neck close-up** in the comparison scene to inspect the collar and lower
head. Earlier static views and intermediate neck comparisons remain available
in Git history at `0fab255`. Keep temporary comparisons out of the tracked set.

## Verification

`metrics.json` contains source measurements. Commands and the character contract
are in [ECHO_SPEC.md](../ECHO_SPEC.md). The real GLB is checked by
`src/echo/echoAsset.test.ts`; fixture captures do not replace a complete manual
acceptance playthrough.

Generic room schemas are retained for workflow compatibility. Room gates are
not certified for this character: floor plans and room layouts do not apply.
Artistic acceptance of this revision remains pending.
