# Pizza Party
Pizza Party is an HTML canvas platform game with three office levels and a CEO boss fight. Play as Max Capacity or Anita Raise. They share the same controls and physics. Run `node build.cjs` to create Pizza-Party.html, then open it in a browser to play offline. The game makes no network requests.

## The route
Each office area is a level with a CLOCK OUT exit. Crossing it shows your time, pizza slices and rating, then leads to the next level.
- Open-Plan Plains. Jump across budget cuts and use the binders to reach pizza and espresso. Three quick cuts have no binders to help. In the filing climb, zigzag up the narrow binders and drop over the far side of a wide cut.
- Meeting Room. Ride the moving blue laptops. Landing on a rolling chair bounces you upward. An espresso lets you knock the chair away from the side. Some laptops are pending: stand on a SIGN HERE button to make them solid, then cross before the five-second countdown ends. Later, two lifts move in opposite directions over a wide cut.
- Office Kitchen. Jump over the hot pots. A yellow warning appears before the steam rises. Some pizza boxes shake and drop after 0.6 seconds underfoot. They return if you miss a jump. Steam alley has three pots in a row with a route above them. In the last jump puzzle every box collapses, so keep moving.
- Executive suite. Enter the lift for a sprint review with the CEO. Your three hearts refill. Jump between the green goalposts to fire a pizza slice. Jump over incoming red tickets and move out of the red columns before tickets drop. Land three hits to win. Each round moves the goal and shortens the opening.

## Controls
- Choose Clock in on the title screen, then pick an employee to play the full game. Choose Title screen from pause or the results screen to end the current run and return to the menu.
- A and D or left and right arrows move. Space, W or up jumps. Hold to jump higher.
- Use the on-screen controls on touch devices. Landscape gives a larger view.
- P or Escape pauses. M toggles sound. F requests full screen in browsers that support it.
- Every eight pizza slices restore a missing heart. You can have up to three hearts.
- Land on a manager or Scope Creep to flatten them. Hold jump on impact to bounce higher and chain stomps. Try a running jump just before the third checkpoint.
- Coffee lets you charge through enemies from the side for 4.5 seconds. Stay clear of desk gaps.
- The clock starts at 4:58, which gives you two minutes. Defeat the CEO by 5 PM. Overtime still counts. Boss retries preserve the run clock and office stats. The browser saves the best full run with a boss win and the mute setting when local storage is available. Checkpoints are for the current run only.
- Boss practice starts a separate fight from the title screen. It does not affect full-run records.
- Stand still for 12 seconds in the office, meeting room or kitchen and watch the raccoon. His remarks rotate, and movement or jumping dismisses them. The run clock keeps ticking.

## Editing and rebuilding
Run `node build.cjs` from the extracted source folder with Node.js. No packages or server are needed. Open the resulting Pizza-Party.html. The source index.html is a template, not the built game.

- index.html contains the view, overlays, controls and responsive styles.
- game.js contains the fixed-step physics, the deadline, canvas renderer, music and sounds. World coordinates use a 1600 × 900 viewport.
- level.js contains the layout as a row of sections. Coordinates are measured from the left edge of each section, so you can add, move or resize one without touching the rest. It also contains the sign-off buttons.
- results.js contains level exits, the results screen, restarts and the transitions between levels.
- effects.js contains visual effects only: squash and stretch, paper, stomp captions, enemy speech and office light.
- idle.js controls blinks, the turn toward the player, dialogue timing and the speech bubble. Edit maxLines or anitaLines to change his remarks. The four expressions use assets/idle.png. Portrait phones show the remark above the game. Reduced motion keeps the direct gaze and skips the intermediate poses.
- boss.js controls the CEO poses, rounds, moving goalposts and ticket attacks. The scene uses suite.png and the four-pose ceo.png sprite sheet.
- assets/title.png contains the opening illustration. The title screen uses live HTML buttons and canvas sparkles that respect reduced motion.
- assets contains the PNGs and the Lilita One typeface from Fontsource. The SIL Open Font License is included in assets/OFL.txt and embedded in the built page. The meeting and kitchen images each have an upper wall layer and a lower counter. The four objects in props.png supply the chair, pot, laptop and pizza box.
- prompts contains the original art direction and the prompts for the extra gameplay assets. The original office art supplies the binder sprites. The clean office supplies the scrolling background. All characters use pre-rendered 2D art.

## Optional browser tests
With Playwright and Chrome available, go into the tests folder after building the game. The level test searches for a route that loses no hearts and checks that the filing climb and sign-off puzzle cannot be skipped. Run each script with the built HTML file as its argument. The scripts write screenshots into the current folder.

```
node flow-test.cjs ../Pizza-Party.html
node level-test.cjs ../Pizza-Party.html
node verify.cjs ../Pizza-Party.html
node boss-test.cjs ../Pizza-Party.html
node reactions.cjs ../Pizza-Party.html
node artwork-check.cjs ../Pizza-Party.html
node idle-test.cjs ../Pizza-Party.html
```
