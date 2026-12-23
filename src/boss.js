import {
  world,
  ground,
  $,
  profiles,
  clamp,
  less,
  storage,
  recordKey,
  abs,
  c,
  art,
  sin,
  W,
  H,
} from './context.js'
import { jingle, note } from './audio.js'
import { state } from './session.js'
import { burst, hurt } from './physics.js'
import { box, grad, shadow, oval, sprite, label, pill } from './drawing.js'
import {
  enterSly,
  slyBeat,
  slyStep,
  slyTip,
  drawSlyBg,
  drawSlyBehind,
  drawSlyOver,
  drawSlyHud,
  slyScreen,
} from './sly.js'
// The executive suite is a fixed screen. It uses the level's normal player
// physics, input, fixed timestep, pause state, particles and audio mixer.

const rounds = [
  {
    first: 600,
    targets: [936, 490, 865],
    open: 3.35,
    cadence: 2.2,
    line: 'Add an Excel button.',
    attack: ['rush'],
  },
  {
    first: 645,
    targets: [218, 644, 310],
    open: 2.65,
    cadence: 1.93,
    line: 'It should do payroll.',
    attack: ['drop', 'rush'],
  },
  {
    first: 565,
    targets: [961, 800, 528],
    open: 2.12,
    cadence: 1.62,
    line: 'Can we ship it yesterday?',
    attack: ['rush', 'drop', 'rush'],
  },
]
// Battle Mode passes true. The campaign's final fight passes false.
function enterSuite(battle) {
  // Start each attempt with the same resources, independent of the office run.
  world.boss = {
    id: 'bill',
    battle,
    hits: 0,
    stage: 'intro',
    age: 0,
    shots: [],
    x: rounds[0].first,
    quip: 'How’s the PDF button?',
    face: 0,
  }
  world.camera = world.shake = world.toastTime = world.beat = 0
  world.nextBeat = 0
  world.platforms = []
  world.gaps = []
  world.foes = []
  world.loot = []
  world.particles = []
  Object.assign(world.hero, {
    clip: undefined,
    ducking: false,
    hit: null,
    pit: null,
    elapsed: 0,
    bounce: 0,
    x: 182,
    y: ground,
    on: true,
    support: null,
    hp: 3,
    boost: 0,
    immune: 0,
    lock: 0,
    vx: 0,
    vy: 0,
    coyote: 0.11,
    buffer: 0,
    dir: 1,
    stride: 0,
  })
  jingle([523, 784, 1047], 0.13)
  $('#status').textContent =
    'CEO fight. Jump through the green sprint goal three times. Dodge the red tickets.'
}
function billBeat(delay) {
  const b = world.beat % 8
  const root = [110, 87.31, 130.81, 98][Math.floor(world.beat / 8) % 4]
  if (b % 2 === 0) {
    note(root * (b === 4 ? 1.5 : 1), 0.33, 0.155, delay, 'triangle')
    note(127, 0.1, 0.09, delay, 'sine', 49)
  } else note(root * [3, 3, 4, 4, 5, 5, 6, 6][b], 0.15, 0.07, delay, 'triangle')
  if (b === 2 || b === 6) note(196, 0.09, 0.09, delay, 'triangle', 119)
  world.nextBeat += [0.184, 0.167, 0.15][world.boss.hits] || 0.15
  world.beat++
}
function phase(name) {
  world.boss.stage = name
  world.boss.age = 0
}
function revise() {
  const b = world.boss,
    r = rounds[b.hits]
  b.from = b.x
  b.to = r.targets[b.moves++ % r.targets.length]
  b.quip =
    b.moves === 1
      ? r.line
      : ['Can we pivot?', 'It’s in the backlog.', 'Let’s circle back.'][(b.moves - 2) % 3]
  b.face = 1
  phase('moving')
  note(277, 0.32, 0.11, 0, 'triangle', 659)
}
function beginRound() {
  const b = world.boss
  b.x = rounds[b.hits].first
  b.moves = 0
  b.attack = 0
  b.face = 0
  b.cooldown = [1.08, 0.73, 0.47][b.hits]
  b.quip = ['Scope is frozen.', 'New acceptance criteria.', 'Final final version.'][b.hits]
  phase('pending')
}
function sendTicket() {
  const b = world.boss,
    round = rounds[b.hits]
  const drop = round.attack[b.attack++ % round.attack.length] === 'drop'
  b.shots.push({
    drop,
    age: 0,
    warning: (drop ? 1.05 : 0.82) * profiles[world.difficulty].warning,
    x: drop ? clamp(world.hero.x, 105, 1080) : 1240,
    y: drop ? -70 : 646,
    speed: drop ? 990 : 510 + b.hits * 80,
  })
  b.cooldown = round.cadence
  note(480, 0.15, 0.11, 0, 'triangle', 331)
  note(480, 0.15, 0.11, 0.17, 'triangle', 331)
}
function billStep(dt) {
  const b = world.boss
  b.age += dt
  if (b.stage === 'defeat') {
    world.shake = Math.max(0, world.shake - dt)
    if (b.age > 1.95) state('won')
    return
  }
  if (b.stage === 'intro') {
    if (b.age > 1.25) beginRound()
    return
  }
  if (b.stage === 'throw') {
    if (b.age >= 0.49) {
      b.hits++
      b.face = b.hits === 3 ? 3 : 2
      b.quip = ['That’s out of scope!', 'Who approved this?', 'I’ll tell the board I did it.'][b.hits - 1]
      burst(1330, 433, 39, ['#ffe37c', '#e83622', '#ff9231', '#fffcef'], 400)
      world.shake = less ? 0 : 0.14
      note(225, 0.23, 0.27, 0, 'triangle', 47)
      if (b.hits === 3) {
        phase('defeat')
        if (!b.battle && (!world.best || world.best > world.t)) {
          world.best = world.t
          storage.set(recordKey(), world.t)
        }
        world.hero.on = true
        world.hero.y = ground
        world.hero.vx = world.hero.vy = world.hero.immune = 0
        world.hero.dir = 1
        for (const x of [250, 740, 1260])
          burst(x, 485, 43, ['#ffcc29', '#ff5674', '#80ffdb', '#fffdf2'], 475)
        jingle([523, 659, 784, 1047, 784, 1047], 0.125)
      } else {
        phase('hit')
        jingle([660, 880], 0.11)
      }
    }
    return
  }
  if (b.stage === 'hit') {
    if (b.age >= 1.03) beginRound()
    return
  }
  const round = rounds[b.hits]
  if (b.stage === 'pending' && b.age >= 0.78) revise()
  if (b.stage === 'moving') {
    const f = clamp(b.age / 0.53, 0, 1)
    b.x = b.from + (b.to - b.from) * f * f * (3 - 2 * f)
    if (f === 1) {
      b.face = 0
      phase('open')
      jingle([587, 784])
    }
  }
  if (b.stage === 'open') {
    if (abs(world.hero.x - b.x) < 110 && !world.hero.on && world.hero.y <= ground - 128) {
      b.launchX = world.hero.x
      b.launchY = world.hero.y - 102
      b.face = 1
      phase('throw')
      b.shots = []
      world.hero.immune = 0
      world.toastTime = 0
      burst(b.x, 480, 14, ['#92ffe9', '#fff4a4'], 183)
      note(330, 0.29, 0.2, 0, 'triangle', 1200)
      return
    }
    if (b.age >= round.open * profiles[world.difficulty].bossWindow) revise()
  }
  b.cooldown -= dt
  if (b.cooldown <= 0) sendTicket()
  for (const s of b.shots) {
    s.age += dt
    if (s.age < s.warning) continue
    if (s.drop) s.y += dt * s.speed
    else s.x -= dt * s.speed
    const top = world.hero.y - (world.hero.ducking ? 112 : 163)
    if (abs(world.hero.x - s.x) < 95 && s.y + 37 > top && s.y - 37 < world.hero.y - 6) {
      s.spent = true
      hurt(false, s.drop ? 'Step out of the red column!' : 'Jump over the red ticket!')
      if (world.mode !== 'play') return
    }
  }
  b.shots = b.shots.filter((s) => !s.spent && s.x > -100 && s.y < 795)
}
function billTip() {
  const b = world.boss
  if (b.stage === 'defeat') return 'CEO defeated! Sprint closed.'
  if (b.stage === 'throw') return 'Special delivery!'
  if (b.stage === 'hit') return b.hits === 1 ? 'One down. Two to go!' : 'One more hit!'
  if (world.toastTime > 0) return world.toast
  if (b.stage === 'intro') return 'Jump through the green goal to fire pizza!'
  if (b.stage === 'moving') return 'Goalposts moving…'
  if (b.shots.some((s) => s.drop && s.age < s.warning)) return 'Move out of the red column!'
  if (b.stage === 'open') return 'Jump between the green posts!'
  return 'Dodge the red tickets!'
}
function drawGate() {
  const b = world.boss,
    x = b.x,
    open = b.stage === 'open',
    moving = b.stage === 'moving'
  const trim = open ? '#66ff9d' : '#ffc642',
    base = open ? '#09564b' : '#823814'
  c.save()
  c.translate(x, 0)
  if (open) {
    box(-108, 316, 216, 403, 0, grad(316, 403, '#21f6ba63', '#beffdc1a', '#1bf5be97'))
    shadow(0, 721, 150)
    for (let i = 0; i < 12; i++) {
      const v = (i / 12 + (less ? 0 : world.anim * 0.39)) % 1
      oval(-89 + ((i * 67) % 173), 700 - v * 350, 3, 4, '#f3ffe4')
    }
    const glow = c.createRadialGradient(0, 446, 8, 0, 446, 99)
    glow.addColorStop(0, '#fffeb9')
    glow.addColorStop(1, '#ffdc3500')
    oval(0, 446, 99, 99, glow)
    sprite(art.pizza, 0, 503 + (less ? 0 : 6 * sin(world.anim * 5)), 117)
  }
  for (const sign of [-1, 1]) {
    const dx = sign * 115
    box(dx - 11, 300, 22, 418, 8, base, '#371e37', 5)
    box(dx - 7, 304, 14, 402, 6, trim)
    for (let k = 0; k < 10; k++) box(dx - 7, 324 + 39 * k, 14, 15, 1, base)
    box(dx - 32, 696, 64, 26, 9, base, '#371e37', 4)
    box(dx - 25, 699, 50, 6, 3, trim)
    oval(dx, 291, 21, 21, '#4c2534')
    oval(dx, 289, 17, 17, grad(272, 35, '#fffacc', trim, base))
  }
  box(-141, 245, 282, 69, 19, '#281732', trim, 5)
  label(moving ? 'MOVING…' : 'SPRINT GOAL', 0, 282, 36, trim)
  if (open)
    box(
      -94,
      297,
      188 * clamp(1 - b.age / (rounds[b.hits].open * profiles[world.difficulty].bossWindow), 0, 1),
      6,
      3,
      trim,
    )
  c.restore()
}
function drawSuite() {
  const b = world.boss
  if (['pending', 'moving', 'open'].includes(b.stage)) drawGate()
  const warning = b.shots.some((s) => s.age < s.warning)
  const face = warning ? 1 : b.face
  shadow(1376, ground, 219)
  sprite(art['ceo' + face], face === 1 ? 1354 : 1373, ground, 419)
  const x = 1288,
    y = 194
  c.font = '32px Lilita'
  const width = Math.max(218, c.measureText(b.quip).width + 52)
  box(x - width / 2, y - 38, width, 79, 25, '#fff9e8', '#44213d', 5)
  c.beginPath()
  c.moveTo(x + 10, y + 36)
  c.lineTo(x + 49, y + 72)
  c.lineTo(x + 46, y + 36)
  c.fillStyle = '#fff9e8'
  c.fill()
  label(b.quip, x, y + 4, 32, '#412042')
}
function drawShots() {
  const b = world.boss
  if (b.stage === 'throw') {
    const f = clamp(b.age / 0.49, 0, 1)
    c.save()
    c.translate(
      b.launchX + (1320 - b.launchX) * f,
      b.launchY + (394 - b.launchY) * f - 148 * sin(Math.PI * f),
    )
    if (!less) c.rotate(f * 6.28)
    sprite(art.pizza, 0, 63, 130)
    c.restore()
  }
  for (const s of b.shots) {
    if (s.age < s.warning) {
      const f = s.age / s.warning
      if (s.drop) {
        box(s.x - 94, 118, 188, 600, 14, '#f522493d', '#ff5760', 3)
        box(s.x - 94, 702, 188 * f, 15, 6, '#ff3b51')
      } else {
        c.beginPath()
        c.setLineDash([16, 14])
        c.strokeStyle = '#f8294cbd'
        c.lineWidth = 6
        c.moveTo(18, s.y)
        c.lineTo(s.x, s.y)
        c.stroke()
        c.setLineDash([])
      }
      const y = s.drop ? 186 : s.y
      oval(s.x, y, 42, 42, '#fff9d6')
      oval(s.x, y, 36, 36, '#df1337')
      label('!', s.x, y + 4, 56)
    } else {
      c.save()
      c.translate(s.x, s.y)
      box(-59, -37, 118, 74, 11, grad(-37, 74, '#ff5154', '#bd1234'), '#5d0d34', 5)
      box(-49, -29, 98, 6, 3, '#ffad87')
      label('ASAP', 0, 6, 34)
      for (let i = -1; i <= 1; i++) {
        if (s.drop) box(23 * i - 3, -76, 6, 30, 3, '#ffe8ad')
        else box(70, 17 * i - 3, 30, 6, 3, '#ffe8ad')
      }
      c.restore()
    }
  }
}
function drawBillHud() {
  const b = world.boss
  pill(603, 24, 394, 70)
  label('CEO', 674, 62, 37, '#ffe381')
  for (let i = 0; i < 3; i++)
    box(732 + i * 79, 45, 67, 28, 9, i < 3 - b.hits ? grad(45, 28, '#ffb567', '#ff4563') : '#634564')
  if (innerWidth >= innerHeight) {
    const msg = billTip()
    c.font = '31px Lilita'
    const w = c.measureText(msg).width + 48
    pill(800 - w / 2, 805, w, 62)
    label(msg, 800, 838, 31)
  }
}

const isSly = () => world.boss?.id === 'sly'
function enterBoss(id, battle) {
  if (id === 'sly') enterSly(battle)
  else enterSuite(battle)
}
function bossBeat(delay) {
  if (isSly()) slyBeat(delay)
  else billBeat(delay)
}
function bossStep(dt) {
  if (isSly()) slyStep(dt, () => enterSuite(false))
  else billStep(dt)
}
function bossTip() {
  return isSly() ? slyTip() : billTip()
}
function drawBossBg() {
  if (isSly()) drawSlyBg()
  else c.drawImage(art.suite, 0, 0, W, H)
}
function drawBoss() {
  if (isSly()) drawSlyBehind()
  else drawSuite()
}
function drawBossOver() {
  if (isSly()) drawSlyOver()
  else drawShots()
}
function drawBossHud() {
  if (isSly()) drawSlyHud()
  else drawBillHud()
}
function bossBounds() {
  return isSly() ? [68, W - 68] : [68, 1110]
}
function bossScreen() {
  if (isSly()) return slyScreen()
  return {
    pauseTitle: 'Sprint review',
    pauseLine: 'Jump between the green posts to fire a slice.',
    pauseStats: [
      ['CEO hits', world.boss.hits + ' / 3'],
      ['Red tickets', 'Jump over them'],
      ['Red columns', 'Move out of the way'],
      ['Resume', 'P or Escape'],
    ],
    lostLine: 'The deadline stays. The goalposts move.',
    hitLabel: 'CEO hits',
  }
}

export {
  bossBeat,
  bossStep,
  drawBossHud,
  bossTip,
  drawBossBg,
  drawBoss,
  drawBossOver,
  bossBounds,
  bossScreen,
  enterBoss,
  enterSuite,
}
