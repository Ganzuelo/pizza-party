// The office levels form a row of sections. Coordinates inside a section are measured
// from its left edge, so a section can be moved, resized or added on its own.
// Physics limits: a full jump rises 379 px and covers about 600 px on the flat.

export const elevatorWidth = 440

export function createLayout(rooms, rules, makeEnemy) {
  const world = { puzzles: {} }
  world.platforms = []
  world.gaps = []
  world.chairs = []
  world.pots = []
  world.foes = []
  world.loot = []
  world.flags = []
  world.buttons = []
  world.flagLines = []
  world.traffic = []
  world.cars = []
  world.foreground = []
  let at = 0,
    room = 0
  world.finishes = []
  const section = (length, place, id) => {
    const span = { start: at, stop: at + length }
    rooms[room].sections.push(span)
    if (id) world.puzzles[id] = span
    place()
    at += length
  }

  // Landable surfaces. A moving platform carries its rider and pickups together.
  // travel: sideways reach. lift: vertical reach. fragile: uses the difficulty profile’s delay.
  // gate: solid only while that sign-off button is running.
  function plat(
    x,
    y,
    w,
    { travel = 0, lift = 0, rate = 2.75, phase = 0, fragile = false, gate = null } = {},
  ) {
    x += at
    const p = {
      x,
      y,
      w,
      travel,
      base: x,
      rest: y,
      id: world.platforms.length,
      dx: 0,
      dy: 0,
      room,
      lift,
      rate,
      phase,
      fragile,
      gate,
      trigger: null,
      falling: false,
    }
    world.platforms.push(p)
    return p
  }
  // retry is where a fall puts the player. By default it is a short run-up away.
  const gap = (l, r, retry) =>
    world.gaps.push([at + l, at + r, retry === undefined ? undefined : at + retry])
  // Leave time to react to a chair even on Hard.
  const chair = (x, range, speed) =>
    world.chairs.push({
      x: at + x,
      home: at + x,
      range,
      speed: Math.min(540, speed * rules.patrol),
      dir: -1,
      hit: null,
    })
  // Traffic keeps coming while the hero is between from and to. 'left' and 'bus'
  // are oncoming, 'right' comes from behind. every is the pause between vehicles.
  const traffic = (from, to, lanes, every = 1.3) =>
    world.traffic.push({ from: at + from, to: at + to, lanes, every, wait: 0.3, turn: 0 })
  // A big car crosses close to the camera, once, somewhere between from and to. Scenery only.
  const passerby = (from, to, dir) =>
    world.foreground.push({ from: at + from, to: at + to, dir, x: null })
  const pot = (x, phase) => world.pots.push({ x: at + x, phase, heat: 0, warning: false })
  // Most checkpoints are silent. A line shows at the bottom of the screen, or on Ben's sign.
  const flag = (x, line = '', sign = false) => {
    world.flags.push(at + x)
    world.flagLines.push([line, sign])
  }
  const button = (x, p, time = rules.gate) => {
    const b = { x: at + x, p, time, until: -1 }
    world.buttons.push(b)
    return b
  }
  function enemy(x, range, kind = 'manager', p = null, speed = 102) {
    world.foes.push(makeEnemy(at + x, range, kind, p, speed * rules.patrol, room))
  }
  const item = (x, y, type = 'pizza', p = null) =>
    world.loot.push({ x: at + x, y, type, p, taken: false })
  function trail(x, y, spacing, offsets, p = null) {
    offsets.forEach((dy, i) => item(x + (i - (offsets.length - 1) / 2) * spacing, y + dy, 'pizza', p))
  }
  const over = (p, rise, spacing, offsets) => trail(p.x - at + p.w / 2, p.y - rise, spacing, offsets, p)
  const coffee = (p) => item(p.x - at + p.w * 0.42, p.y - 100, 'coffee', p)

  for (const [index, definition] of rooms.entries()) {
    room = index
    definition.start = at
    definition.sections = []
    definition.place({ section, plat, gap, chair, pot, flag, button, enemy, item, trail, over, coffee, traffic, passerby })
    world.finishes.push(at - (index < rooms.length - 1 ? 100 : 35))
    // Reserve space beyond the timed course for the elevator.
    at += elevatorWidth
    definition.stop = at
  }
  world.end = at - elevatorWidth
  world.total = world.loot.filter((o) => o.type === 'pizza').length
  return world
}
