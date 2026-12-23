import { world, profiles, puzzles, rooms, abs, step } from './context.js'
import { makeEnemy } from './enemies.js'
import { jingle, note } from './audio.js'
import { tell } from './session.js'
import { createLayout } from './layout.js'

function buildLevel() {
  const { puzzles: spans, ...geometry } = createLayout(rooms, profiles[world.difficulty], makeEnemy)
  Object.assign(puzzles, spans)
  Object.assign(world, geometry)
}

const signedOff = (p) => !p.gate || p.gate.until > world.t
function updateButtons() {
  for (const b of world.buttons) {
    const live = b.until > world.t,
      near = abs(world.hero.x - b.x) < 835
    // The countdown waits until the player steps off.
    if (world.hero.on && world.hero.support === b.p && abs(world.hero.x - b.x) < 72) {
      if (!live) {
        jingle([523, 659, 880], 0.06)
        tell('Signed off. Go!', 1.2)
      }
      b.until = world.t + b.time
    } else if (live && near && Math.ceil(b.until - world.t) !== Math.ceil(b.until - world.t + step))
      note(b.until - world.t < 2 ? 988 : 740, 0.07, 0.1)
  }
}

export { signedOff, updateButtons, buildLevel }
