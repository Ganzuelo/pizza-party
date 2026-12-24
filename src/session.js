import bosses from './bosses.json' with { type: 'json' }
import { captureWin } from './leaderboard.js'
import {
  world,
  art,
  storage,
  recordKey,
  ground,
  $,
  keys,
  held,
  game,
  rooms,
  startLevel,
  deadline,
  roomAt,
  clamp,
  W,
} from './context.js'
import { restPose } from './idle.js'
import { fxReset } from './effects.js'
import { resultsReset, enterLevel } from './results.js'
import { buildLevel } from './levels.js'
import { choosePlayer } from './cast.js'
import { audio, jingle } from './audio.js'
import { enterBoss, bossScreen } from './boss.js'
import { showBosses, startBattle } from './battle.js'
import { launch } from './assets.js'
import { resetTraffic } from './traffic.js'
import { resetForeground } from './foreground.js'
function setup() {
  world.boss = null
  world.best = storage.get(recordKey())
  world.hero = {
    x: 318,
    y: ground,
    vx: 0,
    vy: 0,
    dir: 1,
    hp: 3,
    on: true,
    ducking: false,
    hit: null,
    pit: null,
    support: null,
    coyote: 0.11,
    buffer: 0,
    immune: 0,
    boost: 0,
    lock: 0,
    stride: 0,
    elapsed: 0,
  }
  world.hero.rest = restPose()
  fxReset()
  resultsReset()
  world.t =
    world.camera =
    world.coffees =
    world.stomps =
    world.slices =
    world.shake =
    world.toastTime =
    world.checkpoint =
    world.passed =
    world.beat =
      0
  world.safe = 318
  world.spillAt = -Infinity
  world.particles = []
  buildLevel()
}
function tell(str, dur = 1.85) {
  world.toast = str
  world.toastTime = dur
  $('#status').textContent = str
}
function clearInput() {
  keys.clear()
  held.clear()
  document.querySelectorAll('.down').forEach((b) => b.classList.remove('down'))
  world.hero.buffer = 0
}
function state(next) {
  world.mode = next
  if (next !== 'select') world.castPick = null
  captureWin()
  game.dataset.mode = world.mode
  clearInput()
  $('#intro').hidden = world.mode !== 'ready'
  $('#pause').hidden = world.mode !== 'play'
  $('#veil').hidden = ['play', 'ready', 'select', 'bosses', 'clear'].includes(world.mode)
  $('#cast').hidden = world.mode !== 'select'
  $('#bosses').hidden = world.mode !== 'bosses'
  $('#results').hidden = true
  if (world.mode === 'select') {
    choosePlayer(world.player1)
    return
  }
  if (world.mode === 'bosses') {
    showBosses()
    return
  }
  if ($('#veil').hidden) {
    document.activeElement?.blur()
    return
  }
  const won = world.mode === 'won',
    pause = world.mode === 'paused',
    lost = world.mode === 'lost'
  const boss = bosses.find((entry) => entry.id === world.boss?.id)
  const victory = boss?.victory ?? 'Sprint complete!'
  $('#veil .tab').textContent = pause ? 'Break request' : lost ? 'Incident report' : 'Performance review'
  $('#veil .fileName').textContent = boss
    ? 'Boss battle · ' + boss.name
    : 'Level ' + (world.level + 1) + ' · ' + rooms[world.level].name
  $('#veil .photo img').src = (pause ? art.stare : lost ? art.flinch : art.bossCheer).src
  $('#veil .stamp').textContent = pause ? 'Out of office' : lost ? 'Resubmit' : 'Approved'
  $('#title').textContent = pause ? 'On a break' : lost ? 'Burnout!' : victory
  $('#line').textContent = pause
    ? 'Level ' +
      (world.level + 1) +
      ' of ' +
      (rooms.length + 1) +
      ' · ' +
      world.difficulty.toUpperCase() +
      ' · Beat the CEO by 5 PM.'
    : lost
      ? 'HR put your burnout in the backlog.'
      : world.t <= deadline
        ? 'You shipped it. The CEO rang the opening bell.'
        : 'Overtime approved. Payment in crusts.'
  const tip = rooms[world.level].tip
  let stats = pause
    ? [
        ['Move', 'Arrows or A / D'],
        ['Jump', 'Space, W or Up'],
        ['Duck', 'Hold S or Down'],
        tip,
        ['8 slices', 'Recover one heart'],
        ['Espresso', 'Charge through enemies'],
        ['Pause / Sound', 'P / M'],
      ]
    : [
        ['Pizza slices', world.slices + ' / ' + world.total],
        ['Enemies flattened', world.stomps],
        ['Double espressos', world.coffees],
        ['Time', world.t.toFixed(1) + ' s'],
        ...(won
          ? [
              ['Best time', world.best.toFixed(1) + ' s'],
              ['Pay rise', world.slices === world.total ? '1.51%' : '1.5%'],
            ]
          : []),
      ]
  if (world.boss) {
    const info = bossScreen()
    if (pause) {
      $('#title').textContent = info.pauseTitle
      $('#line').textContent = info.pauseLine
      stats = info.pauseStats
    } else {
      if (lost) $('#line').textContent = info.lostLine
      if (won && info.wonLine) $('#line').textContent = info.wonLine
      // Match the leaderboard, which ranks boss wins to the millisecond.
      if (world.boss.battle)
        stats = [
          ['Time', world.t.toFixed(3) + ' s'],
          [info.hitLabel, world.boss.hits + ' / 3'],
        ]
      else stats.splice(2, 1, [info.hitLabel, world.boss.hits + ' / 3'])
    }
  }
  $('#details').innerHTML = stats
    .map(([a, b]) => '<div><span>' + a + '</span><span>' + b + '</span></div>')
    .join('')
  $('#again').textContent = pause ? 'Resume' : lost ? 'Retry from checkpoint' : 'Play again'
  if (lost && world.boss) $('#again').textContent = 'Retry boss'
  else if (lost && !world.checkpoint) $('#again').textContent = 'Try again'
  else if (won && world.boss?.battle) $('#again').textContent = 'Fight again'
  $('#reset').textContent = world.boss?.battle
    ? 'Choose a boss'
    : world.boss
      ? 'Restart game'
      : 'Restart level'
  $('#reset').hidden = !world.boss?.battle && (won || (lost && !world.checkpoint))
  $('#again').focus({ preventScroll: true })
}
function start() {
  if (!world.ready) return
  audio()
  setup()
  if (startLevel) enterLevel(startLevel)
  else state('play')
  jingle([392, 523, 659])
  tell(startLevel ? 'Playtest: ' + rooms[startLevel].name : rooms[0].opening, 2.4)
}
function resume() {
  audio()
  if (world.mode !== 'paused' && world.boss?.battle) startBattle(world.boss.id)
  else if (world.mode === 'lost' && world.boss) {
    state('play')
    enterBoss(world.boss.id, false)
  } else if (world.mode === 'lost' && world.checkpoint) {
    respawn(world.checkpoint)
    world.hero.hp = 3
    state('play')
    tell('Back from sick leave')
  } else if (world.mode === 'paused') state('play')
  else launch(start)
}
function pause() {
  if (world.mode === 'play') state('paused')
  else if (world.mode === 'paused') resume()
}
function respawn(x) {
  world.hero.rest = restPose()
  Object.assign(world.hero, {
    clip: undefined,
    ducking: false,
    hit: null,
    pit: null,
    buffer: 0,
    bounce: 0,
    elapsed: 0,
    x,
    y: ground,
    vx: 0,
    vy: 0,
    on: true,
    support: null,
    lock: 0,
    immune: 2,
    boost: 0,
    dir: 1,
  })
  world.safe = x
  world.level = roomAt(x)
  world.camera = clamp(x - 480, rooms[world.level].start, rooms[world.level].stop - W)
  world.particles = []
  resetTraffic()
  resetForeground()
  for (const e of world.foes) {
    if (e.letter) e.letter = null
  }
}

export { clearInput, start, setup, state, tell, pause, resume, respawn }
