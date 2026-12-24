import { characters, ground, abs, world, profiles, clamp, sin, W } from './context.js'
import { note } from './audio.js'
import { tell } from './session.js'
import { hurt } from './physics.js'
const species = characters.villains
function makeEnemy(x, range, kind, p, speed, room) {
  const { height, motion, movement } = species[kind]
  return {
    room,
    x,
    y: movement === 'swoop' ? 300 : p ? p.y : ground,
    range,
    kind,
    p,
    origin: x,
    dir: -1,
    h: height,
    speed,
    dead: false,
    squashedAt: null,
    phase: x * 0.21,
    patrolDistance: motion?.patrol ? x % motion.patrol.stride : 0,
    stage: 'idle',
    age: 0,
    letter: null,
  }
}
function swoop(e, dt) {
  e.age += dt
  if (e.stage === 'idle' && abs(world.hero.x - e.origin) < 860) {
    e.stage = 'warning'
    e.age = 0
    e.dir = world.hero.x < e.origin ? -1 : 1
    note(880, 0.2, 0.1, 0, 'triangle', 440)
  } else if (e.stage === 'warning' && e.age >= 0.72 * profiles[world.difficulty].warning) {
    e.stage = 'dive'
    e.age = 0
  } else if (e.stage === 'dive') {
    const u = clamp(e.age / 0.86, 0, 1)
    e.x = e.origin + e.dir * 415 * u
    e.y = 300 + 405 * sin(Math.PI * u)
    if (u === 1) {
      e.stage = 'recover'
      e.age = 0
      e.dir *= -1
    }
  } else if (e.stage === 'recover') {
    e.x = e.origin - e.dir * 415 * Math.max(0, 1 - e.age / 1.3)
    if (e.age > 2.2) {
      e.stage = 'idle'
      e.age = 0
    }
  }
}
function raiseQuills(e, dt, reactions) {
  if (e.room !== world.level) return
  const nearby = abs(world.hero.x - e.x) < (e.stage === 'idle' ? 365 : 410)
  const [brace, flare, , settle] = reactions.durationMs
  const warning = profiles[world.difficulty].warning
  e.age += dt
  let next = e.stage
  if (e.stage === 'idle' && nearby) next = 'brace'
  else if (e.stage === 'brace' && e.age >= (brace * warning) / 1000) {
    next = 'flare'
    note(412, 0.16, 0.1, 0, 'triangle', 740)
  } else if (e.stage === 'flare' && e.age >= flare / 1000) next = 'hold'
  else if (e.stage === 'hold' && !nearby) next = 'settle'
  else if (e.stage === 'settle' && e.age >= settle / 1000) next = 'idle'
  if (next !== e.stage) {
    e.stage = next
    e.age = 0
  }
}
// Phil stands still, faces the hero and keeps one letter in the air at a time.
function throwLetter(e, dt, rules) {
  if (world.boss || e.room !== world.level) {
    e.letter = null
    return
  }
  const onScreen = (x, edge) => x > world.camera - edge && x < world.camera + W + edge
  const mail = e.letter
  if (mail) {
    mail.x += mail.dir * rules.speed * dt
    // Dip from his hand to a low, straight path that ducking cannot avoid.
    mail.age += dt
    mail.y = e.y - rules.release[1] + (rules.release[1] - rules.flight) * clamp(mail.age / 0.18, 0, 1)
    if (!onScreen(mail.x, 60)) e.letter = null
  }
  if (e.dead) return
  e.age += dt
  const away = world.hero.x - e.x
  const visible = onScreen(e.x, -60)
  if (e.stage === 'idle' || e.stage === 'cooldown') e.dir = away < 0 ? -1 : 1
  let next = e.stage
  if (e.stage === 'idle' && visible && !e.letter && abs(away) < rules.range) {
    next = 'windup'
    note(520, 0.2, 0.1, 0, 'triangle', 880)
  } else if (e.stage === 'windup') {
    if (!visible) next = 'idle'
    else if (e.age >= rules.windUp * profiles[world.difficulty].warning) {
      next = 'throw'
      e.letter = { x: e.x + e.dir * rules.release[0], y: e.y - rules.release[1], dir: e.dir, age: 0 }
      note(700, 0.16, 0.12, 0, 'triangle', 240)
    }
  } else if (e.stage === 'throw' && e.age >= rules.followThrough) next = 'cooldown'
  else if (e.stage === 'cooldown' && e.age >= rules.cooldown) next = 'idle'
  if (next !== e.stage) {
    e.stage = next
    e.age = 0
  }
}
function letterHits(e, head) {
  const h = world.hero
  return e.letter && abs(e.letter.x - h.x) < 66 && h.y > e.letter.y - 18 && head < e.letter.y + 18
}
// The upper quills occupy a narrower, rearward area than the cubicle body.
function enemyTop(e, x) {
  const dx = x - e.x
  if (species[e.kind].movement === 'quills') {
    if (dx >= -70 && dx <= 109) {
      if (e.stage === 'flare') return e.y - 291
      if (e.stage === 'hold') return e.y - 272
    }
    return abs(dx) <= 108 ? e.y - 183 : Infinity
  }
  return abs(dx) <= e.h * 0.32 + 48 ? e.y - e.h * 0.83 : Infinity
}
function moveEnemies(dt) {
  for (const e of world.foes) {
    const { movement, motion } = species[e.kind]
    // A letter already in the air outlives a flattened Phil.
    if (movement === 'throw') {
      throwLetter(e, dt, motion.letter)
      continue
    }
    if (e.dead) continue
    if (movement === 'quills') {
      raiseQuills(e, dt, motion.reactions)
      continue
    }
    if (movement === 'stationary') continue
    e.phase += dt * 8.8
    if (movement === 'swoop') {
      if (e.room === world.level) swoop(e, dt)
      continue
    }
    const patrol = motion?.patrol
    const previousX = e.x
    const previousDir = e.dir
    e.x += e.dir * e.speed * dt
    if (abs(e.x - e.origin) >= e.range) {
      e.dir = e.x > e.origin ? -1 : 1
      e.x = clamp(e.x, e.origin - e.range, e.origin + e.range)
    }
    if (patrol) {
      e.patrolDistance = (e.patrolDistance + abs(e.x - previousX)) % patrol.stride
      if (e.dir !== previousDir) e.patrolTurn = world.t
    }
    if (movement === 'grow') e.h = Math.min(232, 162 + world.slices * 2)
    if (movement === 'copy') {
      if (
        world.hero.buffer &&
        world.hero.coyote &&
        abs(world.hero.x - e.x) < 820 &&
        e.stage === 'idle'
      ) {
        e.stage = 'copy'
        e.age = 0
      }
      if (e.stage === 'copy') {
        e.age += dt
        e.y = ground - 248 * sin(Math.PI * clamp((e.age - 0.22) / 0.82, 0, 1))
        if (e.age >= 1.04) {
          e.stage = 'idle'
          e.y = ground
        }
      }
    }
  }
}
// An enemy hit spills this level's pizza.
function dropPizza() {
  const h = world.hero
  const lost = Math.max(0, world.slices - world.entry.slices)
  world.slices -= lost
  h.hit = { age: 0, x: h.x, y: h.y, lost }
  return lost
}
function contact(e) {
  const h = world.hero
  if (h.immune || h.boost) return
  const lost = dropPizza()
  if (species[e.kind].contact === 'steal' && lost) {
    h.immune = 1.9
    tell('Consulting fee! Pizza gone.')
    note(543, 0.3, 0.2, 0, 'triangle', 115)
  } else {
    const line = species[e.kind].hitLine ?? (lost ? 'Dropped this level’s pizza!' : undefined)
    hurt(false, line)
  }
}

export { species, makeEnemy, moveEnemies, enemyTop, letterHits, contact, dropPizza }
