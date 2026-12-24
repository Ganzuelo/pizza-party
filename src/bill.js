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
  down,
} from './context.js'
import { jingle, note } from './audio.js'
import { state } from './session.js'
import { burst, hurt } from './physics.js'
import { box, shadow, oval, sprite, label, pill } from './drawing.js'

const rollMin = 240
const rollMax = W - 240
const wallMin = 120
const wallMax = W - 120
const dizzyMin = 230
const dizzyMax = W - 230
const minWindupGap = 270
const spinFrameSec = 0.065
const spinUpSec = 0.18
const boopSec = 0.48
const chairSpriteH = 296
// Wind occupies a quarter of the frame. Match Bill's scale in the seated poses.
const tornadoSpriteH = chairSpriteH / 0.75
const ceoSpriteH = 240

const rounds = [
  {
    rollSpeed: 320,
    rollTime: 1.05,
    windup: 0.95,
    torpedoSpeed: 820,
    bounces: 0,
    open: 3.15,
    line: 'Time for a quick pivot!',
  },
  {
    rollSpeed: 450,
    rollTime: 0.85,
    windup: 0.78,
    torpedoSpeed: 980,
    bounces: 0,
    open: 2.65,
    line: 'Move fast, break chairs!',
  },
  {
    rollSpeed: 540,
    rollTime: 0.72,
    windup: 0.68,
    torpedoSpeed: 1050,
    bounces: 1,
    open: 2.45,
    line: 'We’re doubling down!',
  },
]

// Battle Mode passes true. The campaign's final fight passes false.
function enterBill(battle) {
  world.boss = {
    id: 'bill',
    battle,
    hits: 0,
    stage: 'intro',
    age: 0,
    x: 1260,
    dir: -1,
    spin: 0,
    bounces: 0,
    quip: 'How’s the PDF button?',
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
    x: 240,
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
    'CEO fight. Jump over Bill’s tornado spin, then stomp his head while he’s dizzy.'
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

function setStage(name) {
  world.boss.stage = name
  world.boss.age = 0
}

function startRoll() {
  const b = world.boss
  b.bounces = 0
  b.dir = abs(b.x - world.hero.x) < 260 ? (b.x < W / 2 ? 1 : -1) : world.hero.x >= b.x ? 1 : -1
  b.quip = ['Scope is frozen.', 'New acceptance criteria.', 'Final final version.'][b.hits]
  setStage('roll')
}

function startWindup() {
  const b = world.boss
  const round = rounds[b.hits]
  b.dir = world.hero.x >= b.x ? 1 : -1
  b.bounces = 0
  b.quip = round.line
  setStage('windup')
  note(880, 0.15, 0.12, 0, 'sawtooth', 520)
  note(660, 0.15, 0.1, 0.12, 'triangle', 440)
}

function hitBill() {
  const b = world.boss
  const h = world.hero
  b.hits++
  h.bounce = 0.18
  h.y = Math.min(h.y, ground - 210)
  h.vx = b.x < W / 2 ? 360 : -360
  h.vy = down('jump') ? -1300 : -950
  h.coyote = h.buffer = 0
  h.on = false
  h.support = null
  world.shake = less ? 0 : 0.14
  world.toastTime = 0
  burst(b.x, ground - 215, 34, ['#ffe37c', '#e83622', '#ff9231', '#fffcef'], 380)
  note(225, 0.23, 0.27, 0, 'triangle', 47)
  if (b.hits >= 3) {
    b.quip = 'I’ll tell the board I did it.'
    setStage('defeat')
    if (!b.battle && (!world.best || world.best > world.t)) {
      world.best = world.t
      storage.set(recordKey(), world.t)
    }
    h.immune = 0
    for (const x of [250, 740, 1260])
      burst(x, 485, 43, ['#ffcc29', '#ff5674', '#80ffdb', '#fffdf2'], 475)
    jingle([523, 659, 784, 1047, 784, 1047], 0.125)
  } else {
    b.quip = ['My comb-over!', 'Who approved this?'][b.hits - 1]
    setStage('hit')
    jingle([660, 880], 0.11)
  }
}

function checkHazardContact(halfW, height, reason) {
  const b = world.boss
  const h = world.hero
  const dx = abs(h.x - b.x)
  const top = h.y - (h.ducking ? 105 : 153)
  if (dx < halfW && h.y > ground - height && top < ground) {
    hurt(false, reason)
    return true
  }
  return false
}

function checkDizzyStomp(dt) {
  const b = world.boss
  const h = world.hero
  const dx = abs(h.x - b.x)
  const headTop = ground - 265
  const oldY = h.y - h.vy * dt
  if (dx < 115 && !h.on && h.vy > 0 && h.y >= headTop && oldY <= ground - 105) {
    hitBill()
    return true
  }
  return false
}

function billStep(dt) {
  const b = world.boss
  b.age += dt

  if (b.stage === 'defeat') {
    world.shake = Math.max(0, world.shake - dt)
    const h = world.hero
    if (!h.on) {
      h.vy += 3210 * dt
      h.y += h.vy * dt
      if (h.y >= ground) {
        h.y = ground
        h.vx = h.vy = 0
        h.on = true
        h.support = null
      }
    }
    if (b.age > 1.95) state('won')
    return
  }

  if (b.stage === 'intro') {
    if (b.age > 1.05) startRoll()
    return
  }

  if (b.stage === 'hit') {
    if (b.age >= 1.05) startRoll()
    return
  }

  const round = rounds[b.hits]

  if (b.stage === 'roll') {
    // Keep space before winding up so the hero always has room to dodge, even beside a wall.
    const tooClose = b.age >= round.rollTime && abs(b.x - world.hero.x) < minWindupGap
    if (tooClose) {
      const away = world.hero.x > b.x ? -1 : 1
      if ((away < 0 && b.x > rollMin + 20) || (away > 0 && b.x < rollMax - 20)) b.dir = away
    }
    b.x += b.dir * round.rollSpeed * dt
    if (b.x <= rollMin) {
      b.x = rollMin
      b.dir = 1
    } else if (b.x >= rollMax) {
      b.x = rollMax
      b.dir = -1
    }
    if (b.age >= 0.3) checkHazardContact(82, 200, 'Watch out for Bill’s chair!')
    if (world.mode !== 'play') return
    if (b.age >= round.rollTime && (abs(b.x - world.hero.x) >= minWindupGap || b.age >= round.rollTime + 1.35))
      startWindup()
    return
  }

  if (b.stage === 'windup') {
    if (b.age >= 0.3) checkHazardContact(82, 200, 'Watch out for Bill’s chair!')
    if (world.mode !== 'play') return
    const dur = round.windup * profiles[world.difficulty].warning
    if (b.age >= dur) {
      b.spin = 0
      setStage('torpedo')
      note(420, 0.34, 0.16, 0, 'sawtooth', 920)
    }
    return
  }

  if (b.stage === 'torpedo') {
    if (!less) b.spin += dt
    b.x += b.dir * round.torpedoSpeed * dt
    checkHazardContact(86, 160, 'Jump over Bill’s spin!')
    if (world.mode !== 'play') return
    const hitLeft = b.dir < 0 && b.x <= wallMin
    const hitRight = b.dir > 0 && b.x >= wallMax
    if (hitLeft || hitRight) {
      b.x = hitLeft ? wallMin : wallMax
      burst(b.x + b.dir * 30, ground - 110, 18, ['#ffe37c', '#fffcef', '#c8e4ff'], 300)
      world.shake = less ? 0 : 0.12
      note(180, 0.22, 0.2, 0, 'triangle', 55)
      if (b.bounces < round.bounces) {
        b.bounces++
        b.dir = -b.dir
        b.quip = 'Coming right back!'
        note(520, 0.22, 0.14, 0, 'sawtooth', 860)
      } else {
        b.x = hitLeft ? dizzyMin : dizzyMax
        b.quip = 'Whoa… my quarterly numbers…'
        setStage('dizzy')
        jingle([587, 784])
      }
    }
    return
  }

  if (b.stage === 'dizzy') {
    if (checkDizzyStomp(dt) || world.mode !== 'play') return
    const dur = round.open * profiles[world.difficulty].bossWindow
    if (b.age >= dur) {
      b.quip = 'Back to business!'
      startRoll()
    }
  }
}

function billTip() {
  const b = world.boss
  if (b.stage === 'defeat') return 'CEO defeated! Quarter closed.'
  if (b.stage === 'hit') return b.hits === 1 ? 'One down. Two to go!' : 'One more hit!'
  if (world.toastTime > 0) return world.toast
  if (b.stage === 'intro') return 'Jump over Bill’s spin, then stomp his head!'
  if (b.stage === 'windup') return 'Get ready to jump over the spin!'
  if (b.stage === 'torpedo') return b.hits === 2 && b.bounces === 0 ? 'Watch the rebound!' : 'Jump over Bill!'
  if (b.stage === 'dizzy') return 'Bill’s dizzy—jump on his head!'
  return 'Watch out for the rolling chair!'
}

function drawQuip(x, y, text) {
  if (!text) return
  const qx = clamp(x, 210, W - 210)
  const qy = clamp(y, 132, 420)
  c.font = '30px Lilita'
  const width = Math.max(190, c.measureText(text).width + 48)
  box(qx - width / 2, qy - 34, width, 68, 22, '#fff9e8', '#44213d', 5)
  label(text, qx, qy + 2, 30, '#412042')
}

function drawDizzyStars(x, y, elapsed) {
  const time = less ? 0 : elapsed
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + time * 6.5
    c.save()
    c.translate(x + 74 * Math.cos(a), y + sin(a) * 14)
    c.rotate(less ? 0 : a * 0.55)
    c.beginPath()
    for (let j = 0; j < 10; j++) {
      const r = j % 2 ? 7 : 15
      const k = (j * Math.PI) / 5
      c.lineTo(r * sin(k), -r * Math.cos(k))
    }
    c.closePath()
    c.strokeStyle = '#bd6417'
    c.lineWidth = 4
    c.stroke()
    c.fillStyle = '#ffe952'
    c.fill()
    c.restore()
  }
}

function drawBillBg() {
  c.drawImage(art.suite, 0, 0, W, H)
}

function drawBillBehind() {
  const b = world.boss
  shadow(b.x, ground, b.stage === 'torpedo' ? 148 : 136)

  if (b.stage === 'windup') {
    const dur = rounds[b.hits].windup * profiles[world.difficulty].warning
    const f = clamp(b.age / dur, 0, 1)
    const alpha = less ? 0.5 : 0.35 + 0.4 * f
    const endX = b.dir > 0 ? wallMax : wallMin
    c.save()
    c.beginPath()
    c.setLineDash([16, 12])
    c.lineCap = 'round'
    c.strokeStyle = `rgba(228, 52, 72, ${alpha})`
    c.lineWidth = 6
    c.moveTo(b.x + b.dir * 60, ground - 26)
    c.lineTo(endX, ground - 26)
    c.stroke()
    c.setLineDash([])
    // Arrowhead showing locked spin direction
    c.fillStyle = `rgba(228, 52, 72, ${alpha})`
    c.beginPath()
    c.moveTo(endX + b.dir * 14, ground - 26)
    c.lineTo(endX - b.dir * 16, ground - 42)
    c.lineTo(endX - b.dir * 16, ground - 10)
    c.closePath()
    c.fill()
    c.restore()
  }
}

function drawBillOver() {
  const b = world.boss
  const flip = -b.dir

  if ((b.stage === 'hit' || b.stage === 'defeat') && b.age < boopSec) {
    sprite(art.billHeadBoop, b.x, ground, chairSpriteH, flip)
    return
  }

  if (b.stage === 'defeat') {
    sprite(art.ceo3, b.x, ground, ceoSpriteH, flip)
    drawQuip(b.x, ground - 290, b.quip)
    return
  }

  if (b.stage === 'dizzy') {
    if (!less && b.age < 0.09) {
      sprite(art.billSpinUp, b.x, ground, chairSpriteH, flip)
      return
    }
    const key = less || Math.floor(b.age / 0.3) % 2 === 0 ? 'billDizzyLeft' : 'billDizzyRight'
    sprite(art[key], b.x, ground, chairSpriteH, flip)
    drawDizzyStars(b.x, ground - 252, b.age)
    return
  }

  if (b.stage === 'torpedo') {
    const frame = less ? 0 : Math.floor(b.spin / spinFrameSec) % 4
    if (!less) {
      c.save()
      c.strokeStyle = 'rgba(255, 250, 232, 0.55)'
      c.lineWidth = 5
      c.lineCap = 'round'
      for (let i = 0; i < 3; i++) {
        const ly = ground - 58 - i * 48
        const lx = b.x - b.dir * (95 + i * 24)
        c.beginPath()
        c.moveTo(lx, ly)
        c.lineTo(lx - b.dir * 52, ly)
        c.stroke()
      }
      c.restore()
    }
    sprite(art['billSpin' + frame], b.x, ground, tornadoSpriteH, flip)
    return
  }

  if (b.stage === 'windup') {
    const dur = rounds[b.hits].windup * profiles[world.difficulty].warning
    const f = clamp(b.age / dur, 0, 1)
    c.save()
    c.translate(b.x, ground)
    if (!less) {
      const squash = 1 - 0.08 * sin(f * Math.PI)
      c.scale(1 + 0.06 * sin(f * Math.PI), squash)
    }
    sprite(dur - b.age <= spinUpSec ? art.billSpinUp : art.billPoint, 0, 0, chairSpriteH, flip)
    c.restore()
    oval(b.x, ground - 266, 26, 26, '#712342')
    oval(b.x, ground - 266, 22, 22, '#ffca40')
    label('!', b.x, ground - 265, 36, '#6f2438')
    drawQuip(b.x, ground - 325, b.quip)
    return
  }

  // Intro, roll and recovery after a non-final boop
  const bob = b.stage === 'roll' && !less ? Math.abs(sin(world.anim * 12)) * 4 : 0
  sprite(art.ceo0, b.x, ground - bob, ceoSpriteH, flip)
  if (b.stage === 'intro' || b.stage === 'hit') drawQuip(b.x, ground - 290, b.quip)
}

function drawBillHud() {
  pill(701, 24, 198, 70)
  label('CEO', 800, 62, 37, '#ffe381')
  if (innerWidth >= innerHeight) {
    const msg = billTip()
    c.font = '31px Lilita'
    const w = c.measureText(msg).width + 48
    pill(800 - w / 2, 805, w, 62)
    label(msg, 800, 838, 31)
  }
}

function billScreen() {
  return {
    pauseTitle: 'Executive suite',
    pauseLine: 'Jump over Bill’s tornado spin and stomp his head when he’s dizzy.',
    pauseStats: [
      ['CEO hits', world.boss.hits + ' / 3'],
      ['Tornado spin', 'Jump over it'],
      ['Dizzy opening', 'Jump on Bill’s head'],
      ['Resume', 'P or Escape'],
    ],
    lostLine: 'Bill spun right through your performance review.',
    hitLabel: 'CEO hits',
  }
}

export {
  enterBill,
  billBeat,
  billStep,
  billTip,
  drawBillBg,
  drawBillBehind,
  drawBillOver,
  drawBillHud,
  billScreen,
}
