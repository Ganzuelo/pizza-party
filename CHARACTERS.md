# Adding characters

The roster lives in [src/characters.json](src/characters.json). IDs are stable lowercase names. Keep them distinct from DOM control IDs and built-in asset keys. Place new source PNGs in the project's `assets/` folder. The build reads only registered artwork. It never edits the masters.

## Heroes

1. Duplicate the Max or Anita entry under `heroes` and use a new ID. Update `name`, `title` (a 16:9 PNG stem, reusable), `badge` (a square PNG stem, shown in the photo on the clear, pause and burnout pop-ups), and `lines` (one or more remarks split into short lines).
2. Provide `hero`, `idle`, `step`, `run`, `air`, `bend`, `duck`, `slip`, `panic`, `flinch`, `recoil`, `blink`, `glance`, `stare` and `talk` frames. Use transparent art, facing right for travel, with feet centered at the bottom. Face the camera for the selection portrait and asides.
3. Each frame accepts a PNG stem in an array such as `["otterRun"]` or a crop such as `["otterPoses",31,637,523,577]`. Crop values are left, top, width and height in source pixels. Align feet consistently across the poses. The build scales each frame to 384 pixels high.
4. Omit `lids` for new art unless it has a matching eyelid overlay in `blinks.png`. The fallback uses the open portrait. Existing entries specify overlay x, y, original face crop height and overlay row.
5. Run `npm run assets` after registering or replacing images. Select the new character, check movement and poses, then rebuild the standalone version. The picker populates automatically and supports scrolling, arrows, digit shortcuts and touch.

[Clips](src/clips.json) are shared. Each frame contains its key, duration, drawn height and vertical lift above the foot position. Walking, running and sprinting use fractions of a stride. Other states use seconds. Add matching frame keys for every hero when expanding shared clips. The controller and collision geometry live outside the artwork.

## Villains

For a set of poses use `frames` with the same crop format as heroes and set `portrait` to the base pose key. The build uses the villain ID for that pose and `id-pose` for the others. The gallery lists all poses in their declared order. `motion` holds timing and source-pixel anchors for the approved sheets.

The three base poses share `assets/villains.png`. The Follow-Up Turtle has a four-step walk. The Scrum Master has a windup, two strides and a skid. The Lunch Bandit has a four-step walk and paired four-pose flights with and without pizza. Each also has impact and flattened art. See `previews/friends/` for motion examples. These are registered assets. Enemy placement and special behaviors are separate.

The gallery's names, stories and abilities come from [planning/profiles.json](planning/profiles.json). Each ability is a name, a description and an optional status: a ticket such as `PIZ-15` for planned, or `Idea`. Leave the status off once it is in the game.

Run `npm run build` to regenerate `dist/Pizza-Party-Characters.html`. Check the live and standalone galleries with `node tests/characters.mjs` while the dev server is running. Keep the expected counts in that test current when adding poses.

Duplicate a `villains` entry and update its ID, PNG `source`, `height`, `stomp`, `hop`, dialogue `lines` and `movement`. Use a transparent square sprite facing left. Height affects contact and rendering. Hop adds visual bounce. Use the following movement names.

| Movement | Behavior |
| --- | --- |
| patrol | Walk within a range |
| grow | Grow as pizza is collected |
| copy | Echo a nearby player jump |
| swoop | Warn, dive and recover |
| stationary | Stay at its spawn point |
| throw | Stay put, face the hero, wind up and throw one low letter at a time |

Barb Dwyer (`porcupine`), formerly Personal Space, stays put on Quiet Floor. Her quills rise when a hero approaches and settle after they pass. The gameplay poses use the measured ground anchors and [source scales](previews/friends/porcupine/v4/preview-scale.json) from the [approved art](previews/friends/porcupine/v4/plan.json).

A villain hit drops all pizza collected in the current level and costs a heart. Set `contact` to `steal` to spare the heart when the hero has pizza to lose. Set `hitLine` for a custom message. Omit `squash` unless the enemy has a matching reaction in the original squash sheet. A stompable enemy without that sheet uses its own compressed sprite. Add unique behavior in [enemies.js](src/enemies.js).

Place the enemy inside a room section with `enemy(1100, 95, 'yourid')`. The first two numbers are the section-relative center and patrol radius. Optional fourth and fifth arguments provide the platform and speed. See the [office layout](src/levels/office.js). Rebuild and check the route on each difficulty.
