import {
  world,
  roomAt,
  $,
  art,
  characters,
  rooms,
  recordKey,
  storage,
  hasNext,
  ground,
  less,
  clamp,
  W,
  c,
  H,
} from './context.js'
import { respawn, state, start, setup, tell } from './session.js'
import { fxReset, fxTick } from './effects.js'
import { launch, transition } from './assets.js'
import { audio, jingle, note } from './audio.js'
import { burst, updateParticles } from './physics.js'
import { moveTraffic } from './traffic.js'
import { moveForeground } from './foreground.js'
import { enterBoss } from './boss.js'
import { openBosses } from './battle.js'
import { boardElevator, exitDuration } from './elevator.js'
// Levels and the results screen. Each room is its own level with a finish line.
// Crossing it stops the clock, plays a short celebration and shows the results.
const ratings = [
  [0.9, 'Exceeds expectations', 'Same pay.'],
  [0.6, 'Meets expectations', 'No raise.'],
  [0.3, 'Shows potential', 'Allegedly.'],
  [0, 'Needs improvement', 'HR has been cc’d.'],
]
const levelSlices = (i) => world.loot.filter((o) => o.type === 'pizza' && roomAt(o.x) === i).length
function resultsReset() {
  world.level = 0
  world.clear = null
  world.wipe = null
  world.entry = { t: 0, slices: 0, coffees: 0, stomps: 0, hp: 3 }
}
function enterLevel(i) {
  world.level = i
  world.clear = null
  world.entry = {
    t: world.t,
    slices: world.slices,
    coffees: world.coffees,
    stomps: world.stomps,
    hp: world.hero.hp,
  }
  world.passed = world.flags.filter((x) => x < rooms[i].start).length
  respawn(i ? rooms[i].start + 140 : 318)
  world.checkpoint = i ? world.hero.x : 0
  world.hero.immune = i ? 1 : 0
  world.shake = 0
  fxReset()
  state('play')
  if (rooms[i].opening) tell(rooms[i].opening, 2.4)
}
function restartLevel() {
  if (world.boss?.battle) {
    openBosses()
    return
  }
  // The boss has its own retry, so a restart from there begins a new run.
  if (world.boss) {
    launch(start)
    return
  }
  if (!world.level) {
    start()
    return
  }
  const keep = world.entry,
    i = world.level
  audio()
  setup()
  world.t = keep.t
  world.slices = keep.slices
  world.coffees = keep.coffees
  world.stomps = keep.stomps
  world.hero.hp = keep.hp
  enterLevel(i)
}
function finishLevel() {
  const time = world.t - world.entry.t,
    key = recordKey(rooms[world.level].id),
    old = storage.get(key)
  const got = world.slices - world.entry.slices,
    of = levelSlices(world.level),
    record = !old || time < old
  if (record) storage.set(key, time)
  world.clear = {
    age: 0,
    time,
    got,
    of,
    old,
    record,
    open: false,
    done: false,
    celebration: 0,
    startX: world.hero.x,
    count: 0,
    tick: 0,
  }
  if (world.hero.y < ground) {
    world.hero.support = null
    world.hero.on = false
  }
  world.hero.vx = world.hero.boost = world.hero.immune = 0
  world.hero.dir = hasNext(world.level) ? -1 : 1
  world.toastTime = 0
  state('clear')
  jingle([523, 659, 784, 1047, 1319], 0.09)
  if (hasNext(world.level))
    burst(
      world.finishes[world.level],
      ground - 150,
      34,
      ['#ffcc29', '#ff5674', '#80ffdb', '#fffdf2'],
      430,
    )
  $('#status').textContent = 'Level ' + (world.level + 1) + ' complete.'
}
function openResults() {
  const r = world.clear,
    next = hasNext(world.level) ? rooms[world.level + 1].name : 'Sly Deck'
  const rating = ratings.find(([v]) => !r.of || r.got / r.of >= v)
  r.open = true
  $('#results .tab').textContent = characters.heroes[world.player1].name
  $('#results .fileName').textContent = 'Level ' + (world.level + 1) + ' · ' + rooms[world.level].name
  $('#results .photo img').src = art.badge.src
  $('#clearLine').textContent = rooms[world.level].result
  $('#clearBest').textContent = r.record
    ? r.old ? 'New best! Was ' + r.old.toFixed(1) + ' s' : 'First run'
    : 'Best ' + r.old.toFixed(1) + ' s'
  $('#clearBest').classList.toggle('record', r.record)
  $('#clearRun').textContent = world.slices + ' this run'
  $('#rating').innerHTML = '<b>' + rating[1] + '</b> ' + rating[2]
  $('#next').textContent = 'Next: ' + next
  $('#rating').classList.remove('on')
  showCount(0)
  $('#results').hidden = false
}
function showCount(f) {
  $('#clearTime').textContent = (world.clear.time * f).toFixed(1) + ' s'
  $('#clearSlices').textContent = Math.round(world.clear.got * f) + ' / ' + world.clear.of
}
function settleResults() {
  world.clear.done = true
  showCount(1)
  $('#rating').classList.add('on')
  note(196, 0.2, 0.2, 0, 'triangle', 98)
  $('#status').textContent =
    'Level ' +
    (world.level + 1) +
    ' complete. Time ' +
    world.clear.time.toFixed(1) +
    ' seconds. ' +
    world.clear.got +
    ' of ' +
    world.clear.of +
    ' pizza slices.'
  $('#next').focus({ preventScroll: true })
}
// The first press finishes the count. The next one moves on.
function clearPress() {
  if (!world.clear?.open || world.wipe || world.clear.age < 1.3) return
  if (world.clear.done) nextLevel()
  else settleResults()
}
function nextLevel() {
  if (world.mode !== 'clear' || world.wipe || world.loading) return
  transition(world.level + 1, beginWipe)
}
function beginWipe() {
  if (world.mode !== 'clear' || world.wipe) return
  audio()
  $('#results').hidden = true
  if (less) leaveLevel()
  else world.wipe = { age: 0, closing: true, x: world.hero.x - world.camera, y: world.hero.y - 110 }
}
function leaveLevel() {
  if (hasNext(world.level)) enterLevel(world.level + 1)
  else {
    world.clear = null
    state('play')
    enterBoss('sly', false)
  }
  if (!less)
    world.wipe = { age: 0, closing: false, x: world.hero.x - world.camera, y: world.hero.y - 110 }
}
function clearStep(dt) {
  const h = world.hero,
    r = world.clear
  world.anim += dt
  r.age += dt
  world.shake = Math.max(0, world.shake - dt)
  if (world.wipe) {
    world.wipe.age += dt
    if (world.wipe.age >= 0.38) leaveLevel()
    return
  }
  if (!h.on) {
    h.vy += 3210 * dt
    h.y += h.vy * dt
    if (h.y >= ground) {
      h.y = ground
      h.vy = 0
      h.on = true
      h.support = null
    }
    h.elapsed += dt
  } else {
    r.celebration += dt
  }
  updateParticles(dt)
  moveTraffic(dt, false)
  moveForeground(dt)
  fxTick(dt)
  world.camera +=
    (clamp(h.x - 480, rooms[world.level].start, rooms[world.level].stop - W) - world.camera) *
    (1 - Math.exp(-dt * 10))
  if (!r.open && r.celebration >= exitDuration) openResults()
  boardElevator()
  if (r.open && !r.done) {
    r.count += dt
    const f = less ? 1 : clamp((r.count - 0.2) / 0.95, 0, 1)
    showCount(1 - (1 - f) ** 2)
    if (f < 1 && f > 0 && (r.tick -= dt) <= 0) {
      r.tick = 0.075
      note(587 + f * 590, 0.07, 0.07, 0, 'triangle')
    }
    if (f === 1) settleResults()
  }
}
function wipeTick(dt) {
  if (world.wipe && (world.wipe.age += dt) >= 0.42) world.wipe = null
}
function drawWipe() {
  if (!world.wipe) return
  const f = clamp(world.wipe.age / (world.wipe.closing ? 0.38 : 0.42), 0, 1),
    r = 1750 * (world.wipe.closing ? (1 - f) ** 2 : f * f)
  c.fillStyle = '#231430'
  c.beginPath()
  c.rect(0, 0, W, H)
  c.arc(world.wipe.x, world.wipe.y, r, 0, Math.PI * 2, true)
  c.fill()
}
export {
  clearPress,
  restartLevel,
  clearStep,
  wipeTick,
  finishLevel,
  drawWipe,
  resultsReset,
  leaveLevel,
  enterLevel,
}
