import {
  world,
  ground,
  $,
  profiles,
  clamp,
  less,
  abs,
  c,
  art,
  sin,
  W,
  H,
  characters,
  down,
} from './context.js'
import { jingle, note } from './audio.js'
import { state } from './session.js'
import { burst, hurt } from './physics.js'
import { box, grad, shadow, oval, sprite, label, pill } from './drawing.js'
import { transition } from './assets.js'

const gull = characters.villains.gull
const flight = gull.motion.flight
const scale = 0.52
const highY = 158
const lowY = ground - 85
const dazedTime = 0.55
const crashPause = 0.28

// The two stars are painted on the same sheet as Gull. Clip them into separate layers.
const dazedStars = [
  { x: 267, y: 24, clip: new Path2D('M211 0H289V29L278 32V48H267L263 38L244 30L240 27H211Z') },
  { x: 291, y: 46, clip: new Path2D('M277 32H306V63H277Z') },
]
const [, , , dazedWidth, dazedHeight] = gull.frames.dazed
const dazedBody = new Path2D()
dazedBody.rect(0, 0, dazedWidth, dazedHeight)
for (const star of dazedStars) dazedBody.addPath(star.clip)

const rounds = [
  {
    circleTime: 1.05,
    speed: 520,
    warning: 1.05,
    diveTime: 0.56,
    open: 1.75,
    dives: 1,
    line: 'Quick pivot!',
  },
  {
    circleTime: 0.9,
    speed: 650,
    warning: 0.85,
    diveTime: 0.42,
    open: 1.35,
    dives: 1,
    line: 'Let’s align on my deck!',
  },
  {
    circleTime: 0.78,
    speed: 760,
    warning: 0.74,
    diveTime: 0.36,
    open: 1.15,
    dives: 2,
    line: 'Double-click on synergy!',
  },
]

function enterSly(battle) {
  world.boss = {
    id: 'sly',
    battle,
    hits: 0,
    stage: 'intro',
    age: 0,
    x: W + 120,
    y: highY,
    dir: -1,
    fromX: W + 120,
    fromY: highY,
    targetX: 800,
    diveCount: 0,
    diveContact: false,
    flap: 0,
    dazed: 0,
    quip: 'Let’s circle back!',
    next: false,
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
  jingle([587, 740, 880], 0.11)
  $('#status').textContent =
    'Sly Deck fight. Dodge the dives and jump on Sly’s head three times.'
}

function slyBeat(delay) {
  const b = world.beat % 8
  const root = [146.83, 130.81, 110, 123.47][Math.floor(world.beat / 8) % 4]
  if (b % 2 === 0) {
    note(root * (b === 4 ? 1.5 : 1), 0.28, 0.14, delay, 'triangle')
    note(138, 0.09, 0.08, delay, 'sine', 52)
  } else {
    note(root * [3, 4, 5, 4, 6, 5, 4, 3][b], 0.13, 0.065, delay, 'triangle')
  }
  if (b === 3 || b === 7) note(240, 0.08, 0.075, delay, 'triangle', 145)
  world.nextBeat += [0.175, 0.16, 0.145][world.boss.hits] || 0.145
  world.beat++
}

function setStage(name) {
  world.boss.stage = name
  world.boss.age = 0
}

function startWarning() {
  const b = world.boss
  const round = rounds[b.hits]
  b.dazed = 0
  b.diveContact = false
  b.targetX = clamp(world.hero.x, 160, W - 160)
  b.dir = b.targetX >= b.x ? 1 : -1
  b.quip = b.diveCount > 0 ? 'One more slide!' : round.line
  setStage('warning')
  note(980, 0.14, 0.13, 0, 'sawtooth', 620)
  note(860, 0.16, 0.11, 0.11, 'triangle', 520)
}

function hitSly() {
  const b = world.boss
  const h = world.hero
  b.hits++
  b.fromX = b.x
  b.fromY = b.y
  h.bounce = 0.18
  h.y = Math.min(h.y, b.y - 72)
  h.vy = down('jump') ? -1300 : -950
  h.coyote = h.buffer = 0
  h.on = false
  h.support = null
  world.shake = less ? 0 : 0.14
  world.toastTime = 0
  burst(b.x, b.y - 30, 26, ['#ffe37c', '#ff9231', '#fffcef', '#92ffe9'], 360)
  note(260, 0.18, 0.24, 0, 'triangle', 60)
  if (b.hits >= 3) {
    b.quip = 'I’ll circle back…'
    setStage('defeat')
    h.immune = 0
    for (const x of [320, 800, 1280])
      burst(x, 485, 36, ['#ffcc29', '#ff5674', '#80ffdb', '#fffdf2'], 440)
    jingle([523, 659, 784, 1047, 784, 1047], 0.12)
  } else {
    b.quip = ['That’s not on the roadmap!', 'Let’s take this offline!'][b.hits - 1]
    setStage('hit')
    jingle([660, 880], 0.1)
  }
}

function checkSlyContact(dt) {
  const b = world.boss
  const h = world.hero
  const dx = abs(h.x - b.x)
  const headTop = b.y - 95
  const oldY = h.y - h.vy * dt
  if (dx < 105 && !h.on && h.vy > 0 && h.y >= headTop && oldY <= b.y + 15) {
    hitSly()
    return true
  }
  const top = h.y - (h.ducking ? 105 : 153)
  if (dx < 85 && h.y > headTop + 28 && top < b.y + 72) {
    const diving = b.stage === 'dive'
    const hp = h.hp
    hurt(false, diving ? 'Dodge Sly’s dive!' : 'Jump on Sly’s head!')
    if (diving) {
      b.diveContact = true
      if (h.hp < hp) b.dazed = dazedTime
    }
  }
  return false
}

function slyStep(dt, onCampaignWin) {
  const b = world.boss
  b.age += dt
  b.dazed = Math.max(0, b.dazed - dt)
  if (!less) b.flap += dt * (b.stage === 'warning' ? 1.45 : b.stage === 'dive' ? 0.5 : 1)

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
    const drop = clamp(b.age / 0.18, 0, 1)
    b.y = b.fromY + (ground - b.fromY) * drop * drop
    if (b.age > 1.95 && !b.next) {
      b.next = true
      if (b.battle) state('won')
      else transition('bill', onCampaignWin)
    }
    return
  }

  if (b.stage === 'intro') {
    const f = clamp(b.age / 1.0, 0, 1)
    const e = 1 - (1 - f) ** 2
    b.x = b.fromX + (1160 - b.fromX) * e
    b.y = highY + (less ? 0 : sin(f * Math.PI * 2) * 14)
    if (f === 1) {
      b.diveCount = 0
      setStage('circle')
    }
    return
  }

  const round = rounds[b.hits]

  if (b.stage === 'circle') {
    b.x += b.dir * round.speed * dt
    if (b.x < 190) {
      b.x = 190
      b.dir = 1
    } else if (b.x > W - 190) {
      b.x = W - 190
      b.dir = -1
    }
    b.y = highY + (less ? 0 : sin(world.anim * 4.5) * 18)
    if (b.age >= round.circleTime) startWarning()
    return
  }

  if (b.stage === 'warning') {
    b.y = highY + (less ? 0 : sin(world.anim * 12) * 6)
    const dur = round.warning * profiles[world.difficulty].warning
    if (b.age >= dur) {
      b.fromX = b.x
      b.fromY = b.y
      setStage('dive')
      note(720, 0.28, 0.14, 0, 'triangle', 260)
    }
    return
  }

  if (b.stage === 'dive') {
    const u = clamp(b.age / round.diveTime, 0, 1)
    b.x = b.fromX + (b.targetX - b.fromX) * u
    b.y = b.fromY + (lowY - b.fromY) * u * u
    if (checkSlyContact(dt) || world.mode !== 'play') return
    if (u === 1) {
      b.diveCount++
      b.fromX = b.x
      b.fromY = b.y
      if (b.diveCount < round.dives) {
        b.toX = clamp(b.x + b.dir * 260, 220, W - 220)
        setStage('reclimb')
      } else {
        b.quip = 'Wait—my slides!'
        setStage('open')
        jingle([587, 784])
      }
    }
    return
  }

  if (b.stage === 'reclimb') {
    const pause = b.diveContact ? 0 : crashPause
    const f = clamp((b.age - pause) / 0.42, 0, 1)
    const e = f * f * (3 - 2 * f)
    b.x = b.fromX + (b.toX - b.fromX) * e
    b.y = b.fromY + (highY - b.fromY) * e
    if (f === 1) startWarning()
    return
  }

  if (b.stage === 'open') {
    b.y = lowY + (less || !b.diveContact ? 0 : sin(world.anim * 9) * 8)
    if (checkSlyContact(dt) || world.mode !== 'play') return
    const dur = round.open * profiles[world.difficulty].bossWindow
    if (b.age >= dur) {
      b.fromX = b.x
      b.fromY = b.y
      b.diveCount = 0
      b.quip = 'Per my last deck!'
      setStage('climb')
    }
    return
  }

  if (b.stage === 'climb') {
    const f = clamp(b.age / 0.52, 0, 1)
    const e = f * f * (3 - 2 * f)
    b.y = b.fromY + (highY - b.fromY) * e
    if (f === 1) setStage('circle')
    return
  }

  if (b.stage === 'hit') {
    if (b.age >= 0.36) {
      const f = clamp((b.age - 0.36) / 0.52, 0, 1)
      const e = f * f * (3 - 2 * f)
      b.y = b.fromY + (highY - b.fromY) * e
      if (f === 1) {
        b.diveCount = 0
        setStage('circle')
      }
    }
  }
}

function slyTip() {
  const b = world.boss
  if (b.stage === 'defeat') return 'Sly Deck defeated!'
  if (b.stage === 'hit') return b.hits === 1 ? 'One down. Two to go!' : 'One more hit!'
  if (world.toastTime > 0) return world.toast
  if (b.stage === 'intro') return 'Dodge the dives and jump on Sly’s head!'
  if (b.stage === 'warning') return 'Move out of the dive zone!'
  if (b.stage === 'dive') return 'Incoming dive!'
  if (b.stage === 'open') return 'Jump on Sly’s head!'
  return 'Watch for the dive marker!'
}

function drawSlyBg() {
  const wall = art.kitchenWall
  const desk = art.kitchenDesk
  if (wall) {
    const w = Math.round((wall.width * 694) / wall.height)
    c.drawImage(wall, Math.round((W - w) / 2), 0, w, 694)
    c.fillStyle = '#fff8e722'
    c.fillRect(0, 0, W, 694)
  } else {
    c.fillStyle = '#cbe2c8'
    c.fillRect(0, 0, W, 694)
  }
  c.fillStyle = grad(694, 206, '#7ebdac', '#cbe2c8')
  c.fillRect(0, 694, W, 206)
  if (desk) {
    const w = desk.width
    for (let x = 0; x < W; x += w) c.drawImage(desk, x, 694, w + 0.5, 206)
  }
  c.fillStyle = '#12092c22'
  c.fillRect(0, 694, W, 11)
}

function drawDazedStars(x, y, dir, elapsed, opacity = 1) {
  const img = art['gull-dazed']
  if (!img) return
  const time = less ? 0 : elapsed
  c.save()
  c.translate(x, y)
  c.scale(-dir * scale, scale)
  for (const [i, star] of dazedStars.entries()) {
    const angle = i * Math.PI + time * 14
    const depth = sin(angle)
    const size = (i ? 1.95 : 1.55) + depth * 0.28 + 0.16 * sin(angle * 3)
    c.save()
    c.globalAlpha = opacity * (0.9 + depth * 0.1)
    c.translate(Math.cos(angle) * 76, depth * 22)
    c.rotate(time * (i ? -5 : 5))
    c.scale(size, size)
    c.translate(-star.x, -star.y)
    c.clip(star.clip)
    c.drawImage(img, 0, 0, dazedWidth, dazedHeight)
    c.restore()
  }
  c.restore()
}

function drawFlight(x, y, dir, rot) {
  const { dazed, flap } = world.boss
  const poses = flight.poses
  const idx = less ? 1 : Math.floor((flap * 1000) / flight.frameMs) % poses.length
  const pose = dazed ? 'dazed' : poses[idx]
  const img = art['gull-' + pose]
  if (!img) return
  const [, , , rawW, rawH] = gull.frames[pose]
  const [ax, ay] = flight.anchorPixels[pose]
  const animatedStars = dazed > 0 && !less
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(-dir * scale, scale)
  c.translate(-ax, -ay)
  if (animatedStars) c.clip(dazedBody, 'evenodd')
  c.drawImage(img, 0, 0, rawW, rawH)
  c.restore()
  if (animatedStars) {
    const headX = x + (ax - 225) * dir * scale
    const headY = y - (ay + 10) * scale
    drawDazedStars(headX, headY, dir, dazedTime - dazed, Math.min(1, dazed / 0.11))
  }
}

function drawQuip(x, y, text) {
  if (!text) return
  const qx = clamp(x, 190, W - 190)
  const qy = clamp(y, 132, 460)
  c.font = '30px Lilita'
  const width = Math.max(190, c.measureText(text).width + 48)
  box(qx - width / 2, qy - 34, width, 68, 22, '#fff9e8', '#44213d', 5)
  label(text, qx, qy + 2, 30, '#412042')
}

function drawSlyBehind() {
  const b = world.boss
  // Ground shadow beneath Sly
  const height = clamp((ground - b.y) / 560, 0, 1)
  shadow(b.x, ground, 128 - height * 58)

  if (b.stage === 'warning') {
    const dur = rounds[b.hits].warning * profiles[world.difficulty].warning
    const f = clamp(b.age / dur, 0, 1)
    const alpha = less ? 0.5 : 0.32 + 0.34 * f
    // Subtle curved trajectory matching the dive arc
    c.save()
    c.beginPath()
    c.setLineDash([10, 12])
    c.lineCap = 'round'
    c.strokeStyle = `rgba(224, 62, 78, ${alpha * 0.78})`
    c.lineWidth = 3.5
    c.moveTo(b.x, b.y + 18)
    c.quadraticCurveTo((b.x + b.targetX) / 2, b.y + 18, b.targetX, ground - 6)
    c.stroke()
    c.setLineDash([])

    // Subtle foreshortened X on the ground at the locked landing spot
    const rx = 34
    const ry = 12
    const gy = ground - 2
    c.lineCap = 'round'
    c.strokeStyle = `rgba(56, 24, 48, ${alpha * 0.55})`
    c.lineWidth = 8
    c.beginPath()
    c.moveTo(b.targetX - rx, gy - ry)
    c.lineTo(b.targetX + rx, gy + ry)
    c.moveTo(b.targetX + rx, gy - ry)
    c.lineTo(b.targetX - rx, gy + ry)
    c.stroke()
    c.strokeStyle = `rgba(235, 68, 82, ${alpha})`
    c.lineWidth = 4.5
    c.stroke()
    c.restore()
  }
}

function drawSlyOver() {
  const b = world.boss
  if (b.stage === 'defeat') {
    const flat = b.age >= 0.18
    const img = art[flat ? 'gull-flat' : 'gull-impact']
    if (img) sprite(img, b.x, b.y + 4, flat ? 115 : 220, -b.dir)
    if (flat && !less) {
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + b.age * 7
        c.save()
        c.translate(b.x + 82 * Math.cos(a), b.y - 138 + sin(a) * 14)
        c.rotate(a * 0.58)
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
    drawQuip(b.x, b.y - 210, b.quip)
    return
  }

  if (b.stage === 'hit' && b.age < 0.36) {
    const img = art['gull-impact']
    if (img) sprite(img, b.x, b.y + 85, 220, -b.dir)
    drawQuip(b.x, b.y - 165, b.quip)
    return
  }

  const seated = art['gull-seated']
  if (seated && !b.diveContact && (b.stage === 'open' || (b.stage === 'reclimb' && b.age < crashPause))) {
    sprite(seated, b.x - b.dir * 25, ground, 180, -b.dir)
    drawDazedStars(b.x + b.dir * 8, ground - 204, b.dir, b.age)
    return
  }

  const rot = less || b.dazed
    ? 0
    : b.stage === 'dive'
      ? b.dir * 0.32
      : b.stage === 'climb' || b.stage === 'reclimb'
        ? -b.dir * 0.22
        : 0
  drawFlight(b.x, b.y, b.dir, rot)

  if (b.stage === 'warning') {
    oval(b.x, b.y - 115, 26, 26, '#712342')
    oval(b.x, b.y - 115, 22, 22, '#ffca40')
    label('!', b.x, b.y - 114, 36, '#6f2438')
  }
  if (['intro', 'warning', 'hit'].includes(b.stage)) {
    drawQuip(b.x, b.y > 260 ? b.y - 175 : b.y + 130, b.quip)
  }
}

function drawSlyHud() {
  const b = world.boss
  pill(603, 24, 394, 70)
  label('SLY', 674, 62, 37, '#ffe381')
  for (let i = 0; i < 3; i++)
    box(
      732 + i * 79,
      45,
      67,
      28,
      9,
      i < 3 - b.hits ? grad(45, 28, '#ffb567', '#ff4563') : '#634564',
    )
  if (innerWidth >= innerHeight) {
    const msg = slyTip()
    c.font = '31px Lilita'
    const w = c.measureText(msg).width + 48
    pill(800 - w / 2, 805, w, 62)
    label(msg, 800, 838, 31)
  }
}

function slyScreen() {
  return {
    pauseTitle: 'Roadmap review',
    pauseLine: 'Dodge Sly’s dives and jump on his head.',
    pauseStats: [
      ['Sly hits', world.boss.hits + ' / 3'],
      ['Red marker', 'Step out before the dive'],
      ['After the dives', 'Jump on Sly’s head'],
      ['Resume', 'P or Escape'],
    ],
    lostLine: 'Sly stole the roadmap and your lunch.',
    hitLabel: 'Sly hits',
  }
}

export {
  enterSly,
  slyBeat,
  slyStep,
  slyTip,
  drawSlyBg,
  drawSlyBehind,
  drawSlyOver,
  drawSlyHud,
  slyScreen,
}
