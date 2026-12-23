import { world, keys, step, rooms, profiles, art, puzzles, ground } from '../src/context.js'
import { solveLevel, replay, solverGoals } from '../src/solver.js'
import { tick, moveRoomProps } from '../src/physics.js'
import { press } from '../src/input.js'
import { respawn, start } from '../src/session.js'
import { render } from '../src/render.js'

export const testGame = {
  world,
  keys,
  step,
  rooms,
  profiles,
  art,
  puzzles,
  ground,
  solveLevel,
  replay,
  solverGoals,
  tick,
  moveRoomProps,
  press,
  respawn,
  start,
  render,
}
