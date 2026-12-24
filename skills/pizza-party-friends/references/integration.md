# Adding approved art to Pizza Party

Check the current `CHARACTERS.md`, `scripts/assets.mjs`, `src/characters.json` and `src/clips.json` before registering. Use the actual source assets folder, currently `assets/`. Copy the selected PNGs there without replacing unrelated artwork. Keep the prompt record and approved source version. IDs must be unique across the roster, DOM control IDs and art keys. Preserve existing characters and controls.

## Heroes

Add one `heroes[id]` entry. Supply a display name, an existing 16∶9 title stem such as `title` unless a custom title is requested, a square `badge` PNG stem for the photo on the clear, pause and burnout pop-ups, short office asides in `lines` as arrays of lines, and the reviewed `frames` object from the checker. Crop arrays contain the PNG stem, left, top, width and height in pixels. Compare anchors and head scale across frames before accepting the values. The build resizes each crop to 384 pixels high, and the game draws it bottom-centered at the clip’s height.

Use the existing animation clips and shared physics. `blink` is the side-facing eyelid pose. `stare` supplies the selection portrait. `shut` is built in `src/cast.js`. Omit `lids` unless the new face actually has a matching overlay in `blinks.png`. Copying Max’s row puts his eyelids on another face. Confirm the new hero appears in the picker, loads the correct frames after switching, and has readable asides. Check both directions, walking, jumping, duck and release, the two pit frames and both impact frames. Extend the pose test's hero list when appropriate.

## Gallery

The LAN page is `characters.html`. Its source is `planning/characters.js`. Rebuild with `npm run build` to regenerate `dist/Pizza-Party-Characters.html`. Preserve the two 16-pose heroes, Manager and Scope Creep (3 each), turtle and bull (7 each), gull (15) and CEO (4). This baseline is 8 characters and 71 poses. Run `node tests/characters.mjs` against the LAN server and offline file. Update the expected roster when adding new artwork. Gallery registration does not place enemies in levels.

## Villains

Use `villains[id]` with `source` set to the approved single sprite's stem. Choose `height` for both collision and rendering, a boolean `stomp`, numeric `hop`, short strings in `lines` and an existing `movement` such as `patrol`, `grow`, `copy` or `swoop`. A suitable ordinary starting point is `height: 190`, `hop: 9`, `stomp: true` and `movement: "patrol"`. Fit these to the approved character and the room. Respect the existing rules for pizza loss, invulnerability, stomping and espresso. In the current game `contact: "steal"` spares a heart when there is pizza to lose.

Use the [villain animation examples](villains.md) and the approved version’s `animation.json`. The artwork plan names are separate from the movement field. The current engine has no built-in bull charge. If requested, implement the windup, rush and skid states explicitly and loop only the running strides. For flight, anchor at the shoulder instead of the sprite bottom. Switch to the loaded pose at the same frame and phase when pickup succeeds. A beak pickup on an uncollected slice differs from stealing the hero’s carried pizza on contact.

For full sets, use `frames` instead of the single `source`. Each key maps to a PNG stem array with an optional crop, just like hero frames. Set `portrait` to one frame key. The build writes that image under the villain ID and all others as `id-pose`. The gallery displays every frame in insertion order. Supply reviewed tracks in `motion`. Keep paired gull flight crops and anchors identical. Indices 0 and 1 of the legacy `squash` sheet belong to Manager and Scope Creep. The game loads a base sprite and optional numbered squash images by default.

When asked to wire the full enemy animation, support optional per-villain crops in the roster and asset build with unique keys, include them in the active room's `roomKeys` in `src/assets.js`, and select them in `fxFoe` and `drawSquash`. Honor the movement stage, direction, grounded baseline and reduced motion. Use the two stomp drawings in order without compressing them a second time. Keep the existing fallback for other enemies. For a non-stompable character, map its warning, attack and recovery to real behavior. Only place the villain in a room when that is in scope. `enemy(1100, 95, 'id')` means section-relative center and patrol radius. Verify it appears in the intended room and that the route remains playable.

## Verify

Run `npm run build` to check assets and TypeScript and regenerate the offline file. Use the existing LAN Vite server or start `npm run dev` on its configured all-interface binding. Verify its actual LAN endpoint, report a clickable LAN URL, and use `GAME_URL` when the test target differs. Run `npm test` and check the specific new character in Chromium. The stock solver can win with an existing hero without ever exercising the new one. Check the offline build and clearly distinguish tested behavior from art that is only staged.
