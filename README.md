# Pizza Party Next

[Play Pizza Party](https://pizzaparty.fyi/)

The original PNGs, Lilita font and OFL license live in `assets/`.

## Play and build

Run the following in the project root with Node 22.12+ and npm.

```sh
npm ci
npm run dev
```

Vite serves the game on all network interfaces at port 5186 by default. Use the Network URL it prints. Choose Start, select Easy, Normal or Hard, then pick a character. How to Play on the title screen shows the controls. Move with arrows or A/D, hold Space, Up or W to jump higher. Hold Down, S or the touch down arrow to duck. Ducking brakes movement and lowers your hitbox while grounded. Jump to spring out of the crouch. Crossing the lip of a pit triggers a startled reaction. You can still jump for a split second after walking off the edge. P or Escape pauses, M toggles sound and F requests fullscreen. Touch controls appear on phones.

Each level has 32 slices. A villain hit costs one heart and drops all the pizza collected in that level. Slices from completed levels are safe. Cars in The Commute count as villains from the side. Their roofs are safe to land on and run across, but a landing is not a stomp. Stomps, espresso charges and environmental hazards do not cost pizza. Every eight slices restore one missing heart.

Choose Battle Mode on the title screen to go straight to a boss. Pick a hero and difficulty, then a boss. Every boss is unlocked. Each attempt starts with full hearts and the clock at zero.

`npm run build` regenerates the artwork, checks TypeScript and creates hosted and standalone pages.

- Host `dist/index.html`, `dist/characters.html`, `dist/levels.html`, `dist/bundle/` and `dist/art/` together.
- Open `dist/Pizza-Party-Characters.html` directly to browse the cast and poses offline.
- Open `dist/Pizza-Party.html` directly for the offline version. It embeds the artwork, game, audio synthesis, font and license.

The hosted version fetches the title, then portraits, then the chosen player and current room. The next room starts decoding 60% of the way through the current one. The offline file follows the same decode schedule with all bytes already present. Browser caches may retain images after the game drops its references.

## Editing the game

- Art Bible: run `npm run art-bible` and open `Pizza-Party-Art-Bible.html` in any browser. It works offline. Pick art to copy it into a prompt or save it as one reference image. Look up a code such as `MAX-DUCK` in the [index](ART_BIBLE.md). Add or describe art in [planning/art-bible.js](planning/art-bible.js), then run the command again. It warns about any PNG in `assets/` that the book leaves out.
- [Heroes & Villains](characters.html) shows the roster and the CEO. Select a character, then open a pose or play the slideshow. Use the left and right arrows to step through poses and Escape to close.
- [Characters and animation guide](CHARACTERS.md) covers the roster and how to add new art.
- [Campaign](src/campaign.json) sets order, music, scenery and text. Add a layout under [levels](src/levels), register its function in [route.js](src/route.js) and add its ID to the campaign. Reuse an existing theme or extend [room loading](src/assets.js) and [rendering](src/render.js) together. The last room ends at the lift. Earlier rooms have exit tape.
- A level can list full-height 1600×900 `panels` in place of a wall and desk strip. They pan as one street, locked to the ground when the level is as long as its panels, and `name-<hero>` replaces `name` for that hero. `exit` places a doorway painted in the last panel, so that level skips the elevator. A `skin` such as `nano` picks the artwork in `assets/<level id>/`. The live Commute and Return to Office use the `nano` skin. The classic versions stay as drafts, at `?level=commute` and `?level=office`.
- [Traffic](src/traffic.js) moves cars wherever a layout calls `traffic(from, to, lanes)`. Every vehicle has a `roof` that carries the hero. [Foreground](src/foreground.js) sends one oversized car past the camera wherever a layout calls `passerby(from, to, dir)`. It is scenery only and is off for reduced motion.
- Set `"draft": true` on a campaign entry to keep a level out of the live campaign and leaderboard. Add `?level=<id>` to the game URL to start at any level, drafts included. Those runs keep separate records and cannot post a full-run time. [Placeholders](src/placeholders.js) draws stand-in scenery and platforms until artwork with the same key is registered in [assets.mjs](scripts/assets.mjs). Return to Sender is a draft at `?level=mailroom`.
- [Bosses](src/bosses.json) fills the Battle Mode menu and the boss leaderboards. Add a boss there with its portrait, artwork keys and `victory` title once its fight is finished, then register the function that starts the fight in [battle.js](src/battle.js). Keep the ID stable, because its scores are stored under `boss-` plus the ID.
- [Difficulty](src/difficulty.json) controls the two sign-off windows, collapse delay, patrol speed, warnings and CEO openings. Normal preserves the original five-second sign-off and 0.6-second box delay. Run and jump physics stay the same on all three settings.
- [Physics](src/physics.js) advances in 1/120-second steps. [Motion](src/animation.ts) chooses a visual state while [effects](src/effects.js) handles reactions. [Results](src/results.js) handles records, replays and transitions. Full-run records are separate for each route and difficulty. Room times use the room ID and difficulty.
- [Level map](levels.html) shows the current run and proposed additions. The commute leads to the office, meeting room, Quiet Floor, kitchen and boss fights. The two-minute deadline still allows overtime.

## Verification

Build once and keep the development server running. In another terminal at the project root run the following.

```sh
npx playwright install chromium
npm test
npm run benchmark
```

Set `GAME_URL` to the Vite Network URL if the default port or interface differs. Tests use a development-only harness and write screenshots into `test-results/`. The pose checks exercise ducking, overhead contact, pizza loss, safe stomps and charges, late jumps, falls and retries for both heroes. The solver searches actual movement inputs through all flags and exits, replays the route, then controls the CEO fight. The Battle Mode checks pick, lose, retry and win a boss fight, then post the time to a private test database. The offline checks use Chromium with network access disabled. The benchmark samples 60 animation frame intervals in each scene at a touch-enabled 844 × 390 viewport and exercises the actual results buttons, room loads and boss restart. It moves directly to exits to keep the benchmark short.

Mobile emulation measures the development machine. For device validation, play on a physical phone over the LAN, especially the sign-off laptops and steam alley. Check missed jumps and deaths by checkpoint with both touch and keyboard before finalizing difficulty.

## Shared leaderboard

Use the trophy on the title screen to view the ten fastest campaign finishes per difficulty. Each boss has its own top ten, which you can open from the Battle Mode menu or the leaderboard's list. After a full win or a Battle Mode win, choose Leaderboard and post a public nickname. In full runs, more slices win ties at the same millisecond. Boss wins rank by time alone. Each run can appear once, and names are not reserved. Standalone offline games stay local.

With no DATABASE_URL, npm run dev uses temporary in-memory Postgres shared by everyone on that server. Restarting clears these scores. They never transfer to Neon. Run node tests/board-ui.mjs against that temporary board to exercise mobile posting.

### Connect Neon

1. Put the Neon Postgres connection string in the project root's ignored .env.local as `DATABASE_URL=postgresql://...`. Keep its SSL parameters. Never use a VITE_ prefix for this secret.
2. Run `npm run db:setup` once per database with a role allowed to create tables and indexes. The script can be rerun safely.
3. Restart `npm run dev`. Verify the temporary-board notice has disappeared and the trophy shows scores or the empty board.
4. For hosting, deploy the Node handler in api/leaderboard.js at /api/leaderboard alongside the Vite build and set DATABASE_URL in the server environment. Static hosting alone cannot run the API. The runtime role needs SELECT and INSERT on pizza_runs. Preview uses the same Neon setting and has no temporary fallback.

The API checks input ranges and ignores repeated run IDs. It trusts browser-reported times and nicknames. Use this for friendly competition. Before a public contest, add submission rate limits and server-side run verification.
