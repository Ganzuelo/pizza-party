import { characters, ground, abs, world, profiles, clamp, sin } from './context.js'
import { note } from './audio.js'
import { tell } from './session.js'
import { hurt } from './physics.js'
const species = characters.villains
function makeEnemy(x, range, kind, p, speed, room) {
  return {
    room,
    x,
    y: species[kind].movement === 'swoop' ? 300 : p ? p.y : ground,
    range,
    kind,
    p,
    origin: x,
    dir: -1,
    h: species[kind].height,
    speed,
    dead: false,
    squashedAt: null,
    phase: x * 0.21,
    stage: 'idle',
    age: 0,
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
function moveEnemies(dt) {
  for (const e of world.foes) {
    if (e.dead) continue
    e.phase += dt * 8.8
    if (species[e.kind].movement === 'swoop') {
      if (e.room === world.level) swoop(e, dt)
      continue
    }
    e.x += e.dir * e.speed * dt
    if (abs(e.x - e.origin) >= e.range) {
      e.dir = e.x > e.origin ? -1 : 1
      e.x = clamp(e.x, e.origin - e.range, e.origin + e.range)
    }
    if (species[e.kind].movement === 'grow') e.h = Math.min(232, 162 + world.slices * 2)
    if (species[e.kind].movement === 'copy') {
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
function contact(e) {
  const h = world.hero
  if (h.immune || h.boost) return
  const lost = Math.max(0, world.slices - world.entry.slices)
  world.slices -= lost
  h.hit = { age: 0, x: h.x, y: h.y, lost }
  if (species[e.kind].contact === 'steal' && lost) {
    h.immune = 1.9
    tell('Consulting fee! Pizza gone.')
    note(543, 0.3, 0.2, 0, 'triangle', 115)
  } else {
    const line = species[e.kind].hitLine ?? (lost ? 'Dropped this level’s pizza!' : undefined)
    hurt(false, line)
  }
}

export { species, makeEnemy, moveEnemies, contact }
