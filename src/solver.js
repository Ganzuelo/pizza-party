import { world, keys, step, ground, puzzles } from './context.js'
import { press } from './input.js'
import { tick } from './physics.js'
import { leaveLevel } from './results.js'
import { start, respawn } from './session.js'
// Loaded into the game page by the tests. It searches short run and jump inputs
// on the real tick() and refuses any that cost a heart, one checkpoint at a time.
const solverMoves = []
for (const d of ['right', 'left']) for (const n of [8, 24]) solverMoves.push([d, 0, n, 999])
solverMoves.push(['', 0, 24, 999])
for (const d of ['right', 'left'])
  for (const hold of [6, 60]) for (const drift of [40, 70, 999]) solverMoves.push([d, hold, 0, drift])
solverMoves.push(['', 60, 0, 999])
function solverMove([d, hold, n, drift], watch) {
  const hp = world.hero.hp
  keys.clear()
  if (d) keys.add(d)
  if (hold) {
    press('jump')
    keys.add('jump')
  }
  for (let i = 0; i < 300; i++) {
    if (hold && i === hold) keys.delete('jump')
    if (i === drift) keys.delete(d)
    tick(step)
    watch?.()
    if (!['play', 'clear'].includes(world.mode) || world.hero.hp < hp || world.hero.y > ground + 60)
      return false
    if (world.mode === 'clear') {
      leaveLevel()
      return true
    }
    if (hold ? i > 3 && world.hero.on : i >= n && world.hero.on) return true
  }
  return false
}
// Options: from and to are indexes into solverGoals(). change edits the level before the search.
// timeless ignores the clock when comparing states, so a hopeless search ends.
// Checkpoints and level exits in the order the player meets them.
const solverGoals = () =>
  [...world.flags.map((x) => ({ x: x + 20, flag: x })), ...world.finishes.map((x) => ({ x }))].sort(
    (a, b) => a.x - b.x,
  )
function solveLevel({
  from = -1,
  to = Infinity,
  change = () => {},
  timeless = false,
  limit = 9000,
} = {}) {
  const fields = [
    'hero',
    't',
    'anim',
    'platforms',
    'gaps',
    'chairs',
    'pots',
    'traffic',
    'cars',
    'foes',
    'loot',
    'buttons',
    'passed',
    'safe',
    'slices',
    'coffees',
    'stomps',
    'checkpoint',
    'spillAt',
    'camera',
    'toast',
    'toastTime',
    'nextAside',
    'level',
    'entry',
  ]
  const save = () => structuredClone(Object.fromEntries(fields.map((k) => [k, world[k]])))
  const load = (s) => {
    world.particles = []
    Object.assign(world, structuredClone(s))
    keys.clear()
    world.mode = 'play'
    world.boss = world.clear = world.wipe = null
  }
  // Only stop at a checkpoint where the hero could stand for half a second. Otherwise the next
  // search can begin a frame before a hit that nothing avoids.
  const calm = () => {
    const s = save(),
      hp = world.hero.hp
    keys.clear()
    for (let i = 0; i < 60; i++) tick(step)
    const safe = world.mode === 'play' && world.hero.hp === hp
    load(s)
    return safe
  }
  start()
  change()
  const goals = solverGoals()
  if (from >= 0) {
    const x = goals[from].flag
    respawn(x)
    world.passed = world.flags.indexOf(x) + 1
    world.checkpoint = x
    world.hero.immune = 0
  }
  let state = save()
  const path = [],
    report = []
  for (let i = from + 1; i <= Math.min(to, goals.length - 1); i++) {
    const { x: goal, flag } = goals[i],
      floor = world.level,
      open = [{ s: state, f: 0, path: [] }],
      seen = new Set()
    let found = null,
      tried = 0,
      reach = 0
    while (open.length && !found && tried < limit) {
      let b = 0
      for (let k = 1; k < open.length; k++) if (open[k].f < open[b].f) b = k
      const node = open.splice(b, 1)[0]
      tried++
      for (const [k, m] of solverMoves.entries()) {
        load(node.s)
        if (!solverMove(m)) continue
        if (
          world.boss ||
          (flag ? world.hero.x > goal && world.hero.y === ground && calm() : world.level > floor)
        ) {
          found = { path: [...node.path, k], s: world.boss ? null : save() }
          break
        }
        reach = Math.max(reach, world.hero.x)
        const key = [
          Math.round(world.hero.x / 45),
          Math.round(world.hero.y / 25),
          timeless ? world.hero.boost > 0 : Math.floor(world.t / 0.4),
          world.buttons.map((b) => b.until > world.t),
        ].join()
        if (seen.has(key)) continue
        seen.add(key)
        open.push({
          s: save(),
          path: [...node.path, k],
          f: world.t + Math.max(0, goal - world.hero.x) / 700,
        })
      }
    }
    const puzzle = Object.keys(puzzles).find(
      (key) => goal >= puzzles[key].start && goal <= puzzles[key].stop,
    )
    report.push({
      puzzle,
      failed: !found,
      goal,
      tried,
      reach: Math.round(reach),
      t: +world.t.toFixed(1),
    })
    if (!found) break
    path.push(...found.path)
    state = found.s
  }
  return { report, path }
}
function replay(path, watch) {
  start()
  for (const k of path)
    if (!solverMove(solverMoves[k], watch)) throw Error('Replay diverged at ' + world.hero.x)
}

export { solveLevel, replay, solverGoals }
