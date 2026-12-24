import { world, ground, $, profiles, less, c, art, W, H } from './context.js'
import { burst, hurt } from './physics.js'
import { state } from './session.js'
import { shadow, oval, label, pill } from './drawing.js'

const rounds = [
  { speed: 802, open: 3.35 },
  { speed: 920, open: 2.65 },
  { speed: 1040, open: 2.12 },
]
const instructions = 'Jump over Ray while he’s red. Boop his head three times when the stars appear.'

// The standing pose faces into the room after the skid. Aim between the horns.
const headX = (b) => b.x + b.dir * 62
const headY = ground - 316

// Battle Mode calls setup() before entry. The campaign never enters this arena.
export function enterRay(battle) {
  world.boss = { id: 'ray', battle, hits: 0, stage: 'ready', age: 0, x: 1320, dir: -1 }
  world.nextBeat = 0
  world.platforms = []
  world.gaps = []
  world.foes = []
  world.loot = []
  world.hero.x = 570
  $('#status').textContent = instructions
}

function phase(b, stage) {
  b.stage = stage
  b.age = 0
  $('#status').textContent = rayTip()
}

export function rayStep(dt) {
  const b = world.boss,
    h = world.hero
  const round = rounds[b.hits]
  b.age += dt
  switch (b.stage) {
    case 'ready':
      if (b.age >= 0.88) phase(b, 'windup')
      break
    case 'windup':
      if (b.age >= 1.32 * profiles[world.difficulty].warning) phase(b, 'charge')
      break
    case 'charge':
      b.x += b.dir * round.speed * dt
      // The torso is dangerous. Leave room above the horns and behind the tail.
      if (Math.abs(h.x - b.x - b.dir * 25) < 159 && h.y > ground - 226)
        hurt(false, 'Hold jump to clear Ray!')
      if (world.mode !== 'play') return
      if (b.dir < 0 ? b.x <= 390 : b.x >= W - 390) phase(b, 'skid')
      break
    case 'skid': {
      const t = clamp(b.age / 0.4)
      b.x = (b.dir < 0 ? 390 : W - 390) + b.dir * 110 * t * (2 - t)
      if (t === 1) {
        b.dir *= -1
        phase(b, 'cool')
      }
      break
    }
    case 'cool': {
      // Require a downward crossing. Running through him or jumping from below never scores.
      const landing = !h.on && h.vy > 0 && h.y >= headY && h.y - h.vy * dt <= headY
      if (landing && Math.abs(h.x - headX(b)) < 100) {
        burst(headX(b), headY, 20, ['#ffe471', '#fff4a4'], 220)
        h.y = headY
        h.vy = -950
        h.vx = b.dir * 470
        h.lock = 0.18
        h.bounce = 0.18
        h.coyote = h.buffer = 0
        b.hits++
        phase(b, b.hits === rounds.length ? 'defeat' : 'hit')
      } else if (b.age >= round.open * profiles[world.difficulty].bossWindow) phase(b, 'ready')
      break
    }
    case 'hit':
      if (b.age >= 0.6) phase(b, 'ready')
      break
    case 'defeat':
      // Normal hero physics stops during a boss celebration.
      if (!h.on) {
        h.x += h.vx * dt
        h.vy += 3210 * dt
        h.y += h.vy * dt
        if (h.y >= ground) {
          h.y = ground
          h.vx = h.vy = 0
          h.on = true
        }
      }
      if (b.age >= 2) state('won')
  }
}

export function rayTip() {
  switch (world.boss.stage) {
    case 'skid':
      return 'Wait for the stars!'
    case 'cool':
      return 'Boop Ray on the head!'
    case 'hit':
      return 'Boop! Get ready for the next charge.'
    case 'defeat':
      return 'Friday deploy cancelled!'
    case 'charge':
      return 'Hold jump to clear Ray!'
    default:
      return 'Two snorts, then Ray charges. Hold jump to clear him!'
  }
}

export function rayScreen() {
  return {
    pauseTitle: 'Server room',
    pauseLine: instructions,
    pauseStats: [
      ['Charge warning', 'Two snorts'],
      ['Stars above Ray', 'Land on his head'],
      ['Resume', 'P or Escape'],
    ],
    lostLine: 'Ray pushed straight to production.',
    hitLabel: 'Head boops',
  }
}

export function drawRayHud() {
  pill(670, 24, 260, 70)
  label('Ray Factor', 800, 62, 37, '#ffe381')
  if (innerWidth < innerHeight) return
  const tip = rayTip()
  c.font = '31px Lilita'
  const width = c.measureText(tip).width + 48
  pill(800 - width / 2, 805, width, 62)
  label(tip, 800, 838, 31)
}

const hot = new WeakMap()
const clamp = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const bossScale = 1.4

// Only flush warm skin tones. Preserve the gold ring, horns, teeth and tailoring.
function flush(img, key) {
  const layer = document.createElement('canvas')
  layer.width = img.width
  layer.height = img.height
  const ctx = layer.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const pixels = ctx.getImageData(0, 0, img.width, img.height)
  const p = pixels.data
  for (let i = 0; i < p.length; i += 4) {
    const [r, g, b] = [p[i], p[i + 1], p[i + 2]]
    const y = Math.floor(i / 4 / img.width) / img.height
    const brow = key === 'bull-passing' ? 0.34 : key === 'bull-windup' ? 0.305 : 0.25
    const mask =
      ease((y - brow + 0.035) / 0.095) *
      ease((226 - g) / 76) *
      ease((r - g - 12) / 38) *
      ease((b - g + 37) / 27) *
      ease((r - 55) / 55)
    p[i] = r + mask * (Math.min(255, r * 1.24 + 15) - r)
    p[i + 1] = g * (1 - 0.68 * mask)
    p[i + 2] = b * (1 - 0.57 * mask)
  }
  ctx.putImageData(pixels, 0, 0)
  return layer
}
export function drawRayBg() {
  const t = world.anim
  c.drawImage(art.serverRoom, 0, 0, W, H)
  c.save()
  c.scale(W / 1672, H / 941)
  const columns = [128, 290, 450, 610, 1149, 1309, 1468, 1628]
  columns.forEach((x, k) => {
    for (let row = 0; row < 8; row++) {
      const id = k * 8 + row
      const wave = Math.sin((less ? 0 : t) * (2 + (id % 5)) + id * 43)
      oval(x, 303 + 45.1 * row, 6, 6, 'rgba(15,35,71,' + 0.91 * ease(wave + 0.45) + ')')
    }
  })
  c.restore()
  c.fillStyle = 'rgba(12,21,54,.23)'
  c.fillRect(0, 0, 1600, 900)
}
function steam(age, x, y, angle, length) {
  if (age <= 0 || age >= 0.53) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const reach = length * (1 - (1 - clamp(age / 0.46)) ** 3)
  const radius = bossScale * (5 + 22 * ease(age / 0.36))
  c.globalAlpha = 0.95 * ease(age / 0.055) * (1 - ease((age - 0.24) / 0.29))
  const g = c.createLinearGradient(0, 0, reach, 0)
  g.addColorStop(0, 'rgba(240,253,255,.48)')
  g.addColorStop(0.3, '#d6f6ff')
  g.addColorStop(1, '#fff')
  c.fillStyle = g
  c.beginPath()
  c.moveTo(0, -2)
  c.quadraticCurveTo(reach * 0.58, -3, reach, -radius * 0.78)
  c.lineTo(reach, radius * 0.78)
  c.quadraticCurveTo(reach * 0.5, 3, 0, 2)
  c.fill()
  for (const [dx, dy, r] of [
    [0, 0, 0.94],
    [-0.6, -0.51, 0.68],
    [0.52, -0.36, 0.69],
    [-0.43, 0.49, 0.67],
    [1.48, 0.26, 0.24],
  ]) {
    oval(reach + dx * radius, dy * radius, r * radius, r * radius, g)
  }
  c.restore()
}

function poseFor(b) {
  switch (b.stage) {
    case 'windup':
      return ['bull-windup', 225]
    case 'charge':
      return less || Math.floor(b.age / 0.09) % 2 ? ['bull-passing', 208] : ['bull-extended', 208]
    case 'skid':
      return ['bull-skid', 238]
    case 'hit':
      return ['bull-impact', 214]
    case 'defeat':
      return b.age < 0.2 ? ['bull-impact', 214] : ['bull-flat', 110]
    default:
      return ['bull', 245]
  }
}

export function drawRay() {
  const b = world.boss
  if (b.stage === 'cool') {
    for (const side of [-1, 0, 1]) {
      const y = headY - 90 + Math.abs(side) * 18 + (less ? 0 : 6 * Math.sin(b.age * 5 + side))
      label('★', headX(b) + side * 60, y, 46, '#ffe471', 'center', 7)
    }
  }
  const [pose, height] = poseFor(b)
  const img = art[pose],
    h = bossScale * height,
    w = (h * img.width) / img.height
  const wind = b.age / profiles[world.difficulty].warning
  const heat =
    b.stage === 'ready'
      ? ease((b.age - 0.4) / 1.26)
      : b.stage === 'windup'
        ? ease((wind + 0.48) / 1.26)
        : b.stage === 'charge'
          ? 1
          : b.stage === 'skid'
            ? 1 - ease(b.age / 0.4)
            : 0
  shadow(b.x, ground, w * 0.56)
  c.save()
  c.translate(b.x, ground - bossScale * (pose === 'bull-extended' ? 12 : pose === 'bull-skid' ? -9 : 0))
  c.scale(-b.dir, 1)
  c.drawImage(img, -w / 2, -h, w, h)
  if (heat > 0) {
    if (!hot.has(img)) hot.set(img, flush(img, pose))
    c.globalAlpha = heat
    c.drawImage(hot.get(img), -w / 2, -h, w, h)
    c.globalAlpha = 1
  }
  if (b.stage === 'windup') {
    for (const start of [0.16, 0.72]) {
      const age = wind - start
      if (age <= 0 || age >= 0.53) continue
      steam(less ? 0.21 : age, -w * 0.235, -h * 0.51, 2.94, 155 * bossScale)
      steam(less ? 0.21 : age, -w * 0.165, -h * 0.51, 2.43, 136 * bossScale)
    }
  }
  c.restore()
}
