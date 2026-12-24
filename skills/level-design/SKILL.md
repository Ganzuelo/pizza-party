---
name: level-design
description: Design or review Pizza Party side-scrolling levels, including setting briefs, branching panoramas, platforms, hazards, prop sheets and gameplay-scale art previews. Use for new levels, seam repairs and art handoffs. For standalone character design use pizza-party-friends.
---

# Pizza Party level design

## Recover the brief

Read the current request, any named issue and its comments, and the level folder under `previews/levels/<slug>/`. Check `GAME_BIBLE.md`, `planning/outline.js` and the relevant game files for context. Follow the latest direction. In the commute, removing background traffic superseded the original gridlock prompts. A saved draft alone does not establish approval.

Match the requested scope. For art-only tickets keep work in the preview folder and leave game code, build scripts and live assets untouched. For review, show the existing work first. For a specific revision, preserve approved pieces and update dependent previews. Respect any requested approval checkpoints without restarting earlier ones.

## Plan the read of the level

- Before new art, write a short `setting.md` covering the route, time, mood, landmarks, palette, light direction, camera height, horizon, ground contact line and area covered by the ground layer. Specify what changes by hero and what is shared.
- Give each obstacle a readable action and a place to recover. For example, introduce a flat roof before traffic makes it a useful escape route. Keep a clear run-up, visible landing and space to react to moving hazards. Check the actual camera and jump physics before claiming a sequence is playable.
- Separate distant scenery, repeatable ground, gameplay objects and actors. Keep the jump corridor calm. Reserve the strongest silhouettes and contrast for things players interact with. If a decorative copy could be mistaken for a hazard, replace it with scenery such as trees or low buildings. Keep moving cars, usable doors, landing surfaces and pits independently placeable.
- Use the imagegen skill for new or revised illustrations. Inspect the approved references first. Save actual prompts and reference identities alongside the art. When exploring a new direction, show one representative scene before spending generations on variants if the brief calls for review.

## Build the panorama

Prefer a continuous painting across difficult joins, then slice it to the game dimensions. For long routes use overlapping sections with common landmarks. Keep the camera, horizon, curb, material texture and shadow direction fixed. Inspect actual output for letterboxing and framing shifts before cropping. Keep a single common stretch at the end of alternative starts and reuse the same downstream files.

Avoid corner glows, repeated cloud clusters and separately lit sky gradients. A pole or tree can disguise a local join but leaves the sky exposed. If a band remains, repaint across the boundary with both sides in context. Matching a single column or stretching a narrow strip can leave a visible vertical fade.

For the approved commute look, inspect `previews/levels/commute/setting.md` and the current route PNGs. Each panel is 1600 × 900, with a horizon at 60%, plain lower 23%, and upper-left morning light. Adapt these values to other briefs.

## Check the pieces at gameplay size

- Read the current sprite drawing and animation sizes in `src/render.js`, `src/drawing.js` and `src/clips.json`. Use rendered height, preserve proportions and align feet and tires on one baseline. Compare standing heroes beside the props, then show a jump in context. Avoid accidental alignments that make a character look supported by distant scenery.
- For returning characters check `src/characters.json`, the gallery and approved art. A shared sprite sheet can hold only part of the roster. Use the approved vehicle shape as the primary reference and the driver as a separate reference. On the commute, the approved v2 enclosed cars are 264 px tall beside 218 px idle heroes. The earlier convertibles are superseded.
- Check transparent sprites on light and dark surfaces for clipping, halos and neighboring sheet fragments. Use the intended facing. Give platforms a clear flat landing edge. Repeat solid ground at least three times to inspect seams. Record file, sheet crop, suggested display size, anchor, usable top or hazard opening in local display pixels.
- For integration, test jump takeoff and landing at the actual relative speeds, including short and held jumps. Keep mockup approval and gameplay verification distinct.

## Inspect and deliver

From the game root, use the bundled helper with the project’s Sharp dependency. Set `SKILL_DIR` to this skill’s directory. Pass panels in travel order. The optional comparison checks a specified number of identical rightmost pixels on alternate starts.

```sh
D=previews/levels/commute
node "$SKILL_DIR/scripts/proof.mjs" "$D" --compare 800 start-anita.png start-max.png middle.png end.png
node "$SKILL_DIR/scripts/proof.mjs" "$D" start-anita.png middle.png end.png
```

The helper creates a fresh temporary proof directory and leaves source art untouched. Inspect every full route at fit width and each join at native size, including sky, horizon, foliage, pavement and shadows. A successful comparison verifies shared pixels only. Check internal edits away from file boundaries too. For ground, supply the same strip three times.

Refresh affected route previews, scale comparisons and obstacle mockups after edits. Save final proofs in the preview folder, keep earlier versions recoverable and identify the current files. Show all requested panels side by side in travel order, including both hero starts when relevant. Report outstanding approvals and untested behavior separately.
