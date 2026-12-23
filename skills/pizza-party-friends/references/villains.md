# Pizza Party villain animation examples

The original art is registered under `villains` in `src/characters.json`. Use each entry's `frames[portrait]` rectangle on `assets/villains.png` for the master. The turtle is on the left, bull in the center and gull on the right. Preserve the newer hero poses when importing old artwork. The historic 57-frame pack predates the 71-pose gallery.

| ID | Source sheets in assets | Gallery poses |
| --- | --- | --- |
| turtle | villains, turtleWalk, officeStomp (top) | Shuffle, four steps, impact, flat |
| bull | villains, bullCharge, bullStomp | Stand, windup, extended, passing, skid, impact, flat |
| gull | villains, gullWalk, officeStomp (bottom), gullFlight, gullFlightEmpty | Sneak, four steps, two reactions, four pizza and four empty wing poses |

For these originals use the roster's crop keys and motion data. The generator's generic plans below are for new art. Run `roster.mjs` with the character ID to inspect the source data. The two GIFs under `previews/friends/` demonstrate the grounded cycles and the pizza pickup.

## Choose a plan before showing the model

| Plan | Approved base and automatic sheets | Total |
| --- | --- | ---: |
| `villain` | Standing, four walking frames and two stomp reactions | 7 |
| `charge` | Standing, windup, two charging strides, skid and two stomp reactions | 7 |
| `flight` | Hover, four flying frames and two stomp reactions | 7 |
| `thief` | Standing, four walking frames, four loaded and four empty flying frames, two stomp reactions | 15 |
| `armored` | Non-stompable base, step, warning, attack and recovery | 5 |

Use `legacy` only to check a previously generated five-frame stompable `Reactions.png` set. Plan names describe the artwork. They do not set game behavior. Adapt feet, wings and prop handling to the actual anatomy. When a request combines behaviors, stage the relevant sheets together, keeping one approved model and one pair of stomp frames.

## Follow-Up Turtle · walk

A slow turtle clutching a sealed envelope, with a single tie knot. Takes three weeks to respond, then asks why you haven't replied. The turtle supersedes the discarded insect concept. Check that the latest character appears everywhere, including prompts, lineup, metadata and exports.

Use alternating near-foot contact, weighted pass, far-foot contact and the opposite pass. Keep the planted foot on the ground line and the shell stable. Slow the cadence for the turtle. Keep the envelope in the same grip, including during both squash reactions.

Original examples include `Follow-Up-Turtle-walk.png`, `Turtle-and-Gull-stomp.png` and `Turtle-and-Gull.gif`.

## Scrum Master · charge

The bull embodies relentless deadlines. Keep his black suit, nose ring and stopwatch. He refuses to release that stopwatch, even when flattened. Start with a standing pose. Play the low windup once, repeat the two opposing running strides during the rush, then skid to a stop once. Never loop the preparation or skid inside the rush. Readability at gameplay scale matters more than speed lines.

Original examples include `Scrum-Master-charge.png` and `Scrum-Master-stomp.png`.

## Lunch Bandit · flying pizza thief

The gull spends most of his time airborne, occasionally landing for a sneaky walk before lifting off. On foot his tie and badge swing, his feet alternate and he keeps his pizza. Keep him stompable. In flight he carries the crust **in his beak**, leaving both wings free. Keep wing tips inside the cells through the whole flap.

1. Generate the four loaded poses using the approved model. Fix the shoulder in place as the wings move through the four phases. Retain this PNG as the layout reference.
2. Generate the empty-beak sheet with **both** the approved master and the loaded sheet. Change just the pizza and the beak contact area. Match canvas dimensions, crop rectangles, phase order, body scale, shoulder anchors and timing.
3. Approach empty, switch at the instant the beak meets the crust and leave loaded. Keep the same phase and elapsed time within the frame. A swoop is a movement path applied to the wingbeat. A separate set of dive drawings is unnecessary unless requested.

The original gull uses `motion.flightEmpty` and `motion.flight`. Both run at 100 ms per pose with the same shoulder offsets in `anchorPixels`, measured from each crop's top left. Match wingsUp, glide, wingsDown and recovery by index. Empty keys end in Empty. At pickup use `flightEmpty.onPickup` and keep the current phase. The original left-facing beak is at `[-210, -10]` from the shoulder in source pixels. Scale both offsets with the sprite, mirror x when reversing direction and measure again for new artwork.

Original examples include `Lunch-Bandit-flight.png`, `Lunch-Bandit-empty.png`, `Lunch-Bandit-swoop.gif`, `gullFlight.png` and `gullFlightEmpty.png`.

## Stomp reactions

Use a dedicated transparent pair for each stompable character. Show a startled compressed impact followed by a completely flattened silhouette. Hold the floor line and keep props legible. The manager’s glasses go crooked, Scope Creep folds into a pile of sticky notes, and the bull’s stopwatch remains visible. Preserve modern office wardrobe where applicable, including a black suit, white shirt and slim black tie. Use `assets/squash.png` as the existing reaction reference. Stars, dust and fading belong to the game. An espresso charge from the side is a different event.

## Produce and inspect the handoff

Example prompts for the three original designs follow. Run the matching command from the game root and save its output as `plan.json` in the character’s version folder.

```sh
node "$SKILL_DIR/scripts/friends.mjs" plan villain turtle 'Follow-Up Turtle, slow bureaucratic turtle with one tie knot, clutching a sealed envelope'
node "$SKILL_DIR/scripts/friends.mjs" plan charge bull 'Scrum Master, bull with a nose ring in a black suit, never drops his stopwatch even when flattened'
node "$SKILL_DIR/scripts/friends.mjs" plan thief gull 'Lunch Bandit, sneaky seagull with a swinging tie and ID badge, guards his stolen pizza on foot and carries it by the crust in his beak in loaded flight'
```

Use the same role and ID for `plan` and `check`. Run the checker on the selected PNGs. It writes `proof.png`, `crops.json`, `frames.json`, `frames.csv`, `animation.json` and GIF previews for completed tracks. Frame table coordinates are sheet pixels. Preview timing is suggested in milliseconds. The stomp uses the current game's 85 ms impact and 1.35 s total. Other intervals are adjustable starting points. The GIF exporter rounds to centiseconds.

For flight, run the checker once to get crops. Inspect the art and measure the same shoulder joint in all four frames. Save `anchors.json` in the version folder. Set `anchorPixels` to an object mapping `wingsUp`, `wingsOut`, `wingsDown` and `wingsFold` to individual [x, y] pairs measured from each **crop's top left**. For the thief, add `pickupOffsetFromShoulderPx` at the root of the file using the beak contact point minus the shoulder position. Reuse the same anchors for both sheets. Ground pose keys can also be supplied to override estimated foot anchors. Rerun the checker. Resolve draft tracks and any spill outside matching crops before delivery. Inspect the GIFs for ground sliding, wing clipping and shoulder drift. The pickup GIF checks a mid-cycle swap in place. For a swoop demo, animate the shoulder path so the beak meets the crust at the bottom of the arc, hide the loose pizza on that frame and verify the loop.

Keep the master, transparent PNG sheets, frame data, animation metadata, measured anchors, actual generation prompts and previews together. Include a ZIP when packaging a character pack. Keep game code unchanged for art-only work.
