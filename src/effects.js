import { art, rand, less, world, ground, clamp, abs, sin, c, rooms, W } from './context.js'
import { layer, sprite, oval, label, shadow, box } from './drawing.js'
import { species } from './enemies.js'
// Motion and atmosphere layer. Everything here is visual: it reads the
// simulation and never changes positions, collisions or timing.
let fx
const fxPops = {
  manager: ['DELEGATED!', 'OUT OF OFFICE', 'RESTRUCTURED!', 'MEETING CANCELLED'],
  scope: ['DESCOPED!', 'WON’T FIX', 'BACKLOGGED!', 'PHASE TWO'],
  phil: ['UNSUBSCRIBED!', 'MARKED AS SPAM', 'SENDER BLOCKED', 'REPORTED!'],
}
function fxReset() {
  fx = { squash: 0, speed: 0, lean: 0, on: true, vy: 0, sheets: [], pops: [], ghosts: [], paper: 0 }
}
function fxPrepare() {
  art.mote = layer(32, 32, (g) => {
    const f = g.createRadialGradient(16, 16, 0, 16, 16, 16)
    f.addColorStop(0, '#fffbe0')
    f.addColorStop(0.35, '#fff3b8aa')
    f.addColorStop(1, '#fff3b800')
    g.fillStyle = f
    g.fillRect(0, 0, 32, 32)
  })
  art.beam = layer(700, 694, (g) => {
    const f = g.createLinearGradient(200, 0, 430, 110)
    f.addColorStop(0, '#fff0b000')
    f.addColorStop(0.5, '#fff0b066')
    f.addColorStop(1, '#fff0b000')
    g.fillStyle = f
    g.beginPath()
    g.moveTo(330, 0)
    g.lineTo(560, 0)
    g.lineTo(330, 694)
    g.lineTo(0, 694)
    g.fill()
    g.globalCompositeOperation = 'destination-in'
    const fade = g.createLinearGradient(0, 0, 0, 694)
    fade.addColorStop(0, '#000')
    fade.addColorStop(1, '#0000')
    g.fillStyle = fade
    g.fillRect(0, 0, 700, 694)
  })
}
function fxSheet(x, y, kind, color, power = 1) {
  fx.sheets.push({
    x,
    y,
    kind,
    color,
    vx: rand(-260, 260) * power,
    vy: rand(-520, -190) * power,
    turn: rand(0, 6),
    spin: rand(-3, 3),
    flip: rand(0, 6),
    life: rand(1.2, 2.1),
    size: rand(0.8, 1.15),
  })
}
function fxPapers(x, y, n, power) {
  if (less) return
  for (let i = 0; i < n; i++) fxSheet(x + rand(-40, 40), y - 10, 'page', '#fffdf4', power)
}
function fxStomp(e) {
  fx.pops.push({
    x: e.x,
    y: e.y - e.h * 0.9,
    age: 0,
    kind: e.kind,
    text: (fxPops[e.kind] ?? fxPops.manager)[(world.stomps - 1) % 4],
  })
  fx.speed -= 5
  if (less) return
  for (let i = 0; i < 14; i++)
    fxSheet(
      e.x + rand(-60, 60),
      e.y - e.h * rand(0.3, 0.8),
      e.kind === 'scope' ? 'note' : i < 10 && e.kind !== 'phil' ? 'feather' : 'page',
      e.kind === 'scope'
        ? ['#ff4fa0', '#ff4fa0', '#ffd94d', '#ff9a3d'][i % 4]
        : i < 10 && e.kind !== 'phil'
          ? ['#8d88a8', '#6b6788', '#a59fc0'][i % 3]
          : '#fffdf4',
      1.15,
    )
}
function fxTick(dt) {
  const h = world.hero
  // Damped spring: stretch on take-off, squash on landing.
  if (h.on && !fx.on && fx.vy > 500) {
    fx.speed -= fx.vy / 430
    if (h.y === ground && !world.boss) fxPapers(h.x, h.y, fx.vy > 1300 ? 5 : 2, 0.8)
  }
  if (!h.on && h.vy < -900 && fx.vy >= 0) fx.speed += 3.4
  fx.on = h.on
  fx.vy = h.vy
  fx.speed += (-430 * fx.squash - 23 * fx.speed) * dt
  fx.squash = clamp(fx.squash + fx.speed * dt, -0.2, 0.16)
  const lean = h.on ? (h.vx / 620) * 0.07 : h.dir * clamp(h.vy / 1500, -1, 1) * 0.09
  fx.lean += (lean - fx.lean) * (1 - Math.exp(-dt * 13))
  if (h.on && h.y === ground && abs(h.vx) > 500 && !world.boss && (fx.paper -= dt) <= 0) {
    fx.paper = rand(0.3, 0.65)
    fxPapers(h.x - h.dir * 60, h.y, 1, 0.6)
  }
  for (const q of fx.sheets) {
    q.life -= dt
    q.flip += dt * 7
    q.turn += q.spin * dt
    q.vx *= 1 - 1.7 * dt
    q.vy += (150 - q.vy) * 2.6 * dt
    q.x += (q.vx + 60 * sin(q.flip * 0.7)) * dt
    q.y += q.vy * dt
  }
  fx.sheets = fx.sheets.filter((q) => q.life > 0)
  for (const p of fx.pops) p.age += dt
  fx.pops = fx.pops.filter((p) => p.age < 1.1)
  fx.ghosts = fx.ghosts.filter((g) => world.anim - g.at < 0.24)
  for (const [i, e] of world.foes.entries()) {
    if (e.dead) continue
    e.face = (e.face ?? -e.dir) + (-e.dir - (e.face ?? -e.dir)) * (1 - Math.exp(-dt * 22))
    e.talk = Math.max(-5, (e.talk ?? -5) - dt)
    if (e.talk <= -5 && abs(h.x - e.x) < 430 && abs(h.y - e.y) < 330) {
      e.talk = 1.7
      const lines = species[e.kind].lines
      e.says = lines[i % lines.length]
    }
  }
}
function fxSprite(img, x, y, h, dir, sx, sy, rot) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(sx, sy)
  sprite(img, 0, 0, h, dir)
  c.restore()
}
// Poses cut from differently sized sheets share a ground anchor and a drawn height.
function fxPose(e, pose) {
  const { frames, portrait, motion } = species[e.kind]
  const [, , , w, h] = frames[pose]
  const [x, y] = motion.anchorPixels[pose]
  const scale = motion.heights[pose] / h
  c.save()
  c.translate(e.x, e.y)
  c.scale(-e.dir, 1)
  c.drawImage(art[pose === portrait ? e.kind : e.kind + '-' + pose], -x * scale, -y * scale, w * scale, h * scale)
  c.restore()
}
function fxLetter(e) {
  const { x, y, dir } = e.letter
  shadow(x, e.y, 38)
  sprite(art[e.kind + '-letter'], x, y + 24, species[e.kind].motion.letter.height, -dir)
}
function fxFoe(e) {
  const img = art[e.kind]
  const { patrol, reactions, letter } = species[e.kind].motion ?? {}
  if (e.stage === 'warning') {
    oval(e.x, e.y - e.h - 32, 27, 27, '#712342')
    oval(e.x, e.y - e.h - 32, 23, 23, '#ffca40')
    label('!', e.x, e.y - e.h - 32, 39, '#6f2438')
  }
  if (reactions) {
    let pose = e.stage === 'idle' ? 'base' : e.stage
    if (less && pose === 'flare') pose = 'hold'
    if (less && pose === 'settle') pose = 'base'
    const frame = pose === 'base' ? img : art[e.kind + '-' + pose]
    const [, , , sourceW, sourceH] = species[e.kind].frames[pose]
    const [anchorX, anchorY] = reactions.anchorPixels[pose]
    const scale = reactions.heights[pose] / sourceH
    shadow(e.x, e.y, 118)
    c.drawImage(frame, e.x - anchorX * scale, e.y - anchorY * scale, sourceW * scale, sourceH * scale)
  } else if (letter) {
    shadow(e.x, e.y, e.h * 0.52)
    fxPose(e, { windup: 'wind-up', throw: 'throw' }[e.stage] ?? 'idle')
  } else if (less) {
    shadow(e.x, e.y, e.h * 0.52)
    sprite(img, e.x, e.y, e.h, -e.dir)
  } else if (patrol) {
    const step = Math.floor((e.patrolDistance / patrol.stride) * patrol.poses.length)
    const turning = world.t - (e.patrolTurn ?? -Infinity) < patrol.turnSeconds
    const pose = turning ? patrol.turnPose : patrol.poses[step]
    shadow(e.x, e.y, e.h * 0.52)
    sprite(art[e.kind + '-' + pose], e.x, e.y, e.h, -e.dir)
  } else {
    const s = sin(e.phase),
      air = abs(s),
      hop = air * species[e.kind].hop
    // Weight goes into the feet between steps, then the body springs up.
    const sy = e.kind === 'scope' ? 0.9 + 0.16 * air : 0.965 + 0.055 * air
    shadow(e.x, e.y, e.h * (0.55 - 0.09 * air))
    fxSprite(
      img,
      e.x,
      e.y - hop,
      e.h,
      e.face ?? -e.dir,
      1 / sy,
      sy,
      e.stage === 'dive' ? -e.dir * 0.35 : s * (e.kind === 'scope' ? 0.05 : 0.085),
    )
  }
  if ((!(reactions || letter) || e.stage === 'idle') && e.stage !== 'warning' && e.talk > 0 && e.y - e.h > 205 && !world.hero.hit?.lost) {
    const pop = clamp(Math.min((1.7 - e.talk) / 0.12, e.talk / 0.12), 0, 1)
    c.save()
    c.translate(e.x, e.y - e.h - 26)
    c.scale(pop, pop)
    c.font = '28px Lilita'
    const w = c.measureText(e.says).width + 40
    box(-w / 2, -52, w, 52, 20, '#fff9e9', '#3c203e', 4)
    c.beginPath()
    c.moveTo(-9, -3)
    c.lineTo(2, 15)
    c.lineTo(15, -3)
    c.fillStyle = '#fff9e9'
    c.fill()
    c.beginPath()
    c.moveTo(-9, 0)
    c.lineTo(2, 16)
    c.lineTo(15, 0)
    c.strokeStyle = '#3c203e'
    c.lineWidth = 4
    c.stroke()
    label(e.says, 0, -24, 28, '#3c203e')
    c.restore()
  }
}
// A brief comic accent above the ears makes the change of expression legible at phone size.
function pitReaction(x, y, dir, age) {
  if (age >= 0.24) return
  c.save()
  c.translate(x + dir * 15, y - 12)
  c.globalAlpha *= Math.min(1, (0.24 - age) * 12)
  c.rotate(-0.55)
  for (let i = 0; i < 3; i++) {
    const length = i === 1 ? 38 : 28
    box(-6, -length - age * 60, 12, length, 6, '#ffdc45', '#392342', 5)
    c.rotate(0.55)
  }
  c.restore()
}
function fxHero(img, x, y, h, dir) {
  if (less) {
    sprite(img, x, y, h, dir)
    return
  }
  if (world.hero.pit) pitReaction(x, y - h, dir, world.hero.elapsed)
  if (world.hero.boost && !world.hero.pit) {
    for (const g of fx.ghosts) {
      const a = c.globalAlpha
      c.globalAlpha = a * 0.34 * (1 - (world.anim - g.at) / 0.24)
      sprite(g.img, g.x, g.y, g.h, g.dir)
      c.globalAlpha = a
    }
    const last = fx.ghosts.at(-1)
    if (!last || world.anim - last.at > 0.045) fx.ghosts.push({ img, x, y, h, dir, at: world.anim })
  }
  const rest = world.hero.on && abs(world.hero.vx) < 35 ? 0.009 * sin(world.anim * 2.7) : 0
  const sy = 1 + fx.squash + rest
  fxSprite(img, x, y, h, dir, 1 / sy, sy, fx.lean)
}
function fxAir() {
  // Sunbeams belong to the first office floor.
  const room = rooms[world.level]
  if (world.boss || room.id !== 'office') return
  const edge = room.stop - world.camera
  c.save()
  c.beginPath()
  c.rect(0, 0, Math.min(W, edge), 694)
  c.clip()
  c.globalCompositeOperation = 'screen'
  for (let i = 0; i < 5; i++) {
    c.globalAlpha = less ? 0.5 : 0.5 + 0.3 * sin(world.anim * 0.55 + i * 1.9)
    // Wrap the beams so they reach the end of a long room.
    c.drawImage(art.beam, ((((i * 620 + 580 - world.camera * 0.207) % 3100) + 3100) % 3100) - 700, 0)
  }
  c.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 46; i++) {
    const drift = less ? 0 : world.anim * (9 + (i % 5) * 4)
    const x =
      ((((i * 197.3 + drift - world.camera * (0.25 + (i % 4) * 0.07)) % 1720) + 1720) % 1720) - 60
    const y =
      ((((i * 89.7 - drift * 0.6) % 640) + 640) % 640) + 20 + (less ? 0 : 14 * sin(world.anim * 0.8 + i))
    const r = 5 + (i % 4) * 3
    c.globalAlpha = 0.35 + 0.45 * sin(i * 2.1 + (less ? 0 : world.anim * 1.3)) ** 2
    c.drawImage(art.mote, x - r, y - r, 2 * r, 2 * r)
  }
  c.restore()
}
function pizzaSpill({ x, y, age, lost }) {
  c.save()
  c.globalAlpha = clamp((0.85 - age) * 5, 0, 1)
  // The flying slices are visual only. Cap their number so the face stays visible.
  const count = Math.min(lost, 6)
  if (!less && age < 0.64) {
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1
      const spread = Math.floor(i / 2)
      c.save()
      c.globalAlpha *= clamp((0.64 - age) * 6, 0, 1)
      c.translate(
        x + side * (96 + (330 + spread * 235) * age),
        y - 130 - (1020 - spread * 240) * age + 1600 * age ** 2,
      )
      c.rotate(side * (age * 9 + spread))
      sprite(art.pizza, 0, 27, 54)
      c.restore()
    }
  }
  const text = '−' + lost + (lost === 1 ? ' slice' : ' slices')
  label(text, x, y - 298 - (less ? 0 : age * 60), 43, '#ffdf67', 'center', 10)
  c.restore()
}
function fxWorld() {
  for (const q of fx.sheets) {
    c.save()
    c.globalAlpha = clamp(q.life * 2.5, 0, 1)
    c.translate(q.x, q.y)
    c.rotate(q.turn)
    c.scale(q.size, q.size * (0.3 + 0.7 * abs(Math.cos(q.flip))))
    if (q.kind === 'feather') {
      c.beginPath()
      c.moveTo(-20, 0)
      c.quadraticCurveTo(-4, -13, 20, -2)
      c.quadraticCurveTo(0, 11, -20, 0)
      c.fillStyle = q.color
      c.fill()
      c.strokeStyle = '#4a4666'
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(-26, 1)
      c.lineTo(14, -1)
      c.stroke()
    } else if (q.kind === 'note') box(-14, -14, 28, 28, 2, q.color, '#a3215f66', 1.5)
    else {
      box(-17, -22, 34, 44, 2, q.color, '#8a7a9a', 1.5)
      for (let i = 0; i < 4; i++) box(-11, -14 + i * 8, i === 3 ? 12 : 22, 3, 1, '#b9aec6')
    }
    c.restore()
  }
  for (const p of fx.pops) {
    const s =
      p.age < 0.09 ? 0.5 + (p.age / 0.09) * 0.75 : 1 + 0.25 * Math.max(0, 1 - (p.age - 0.09) / 0.1)
    if (p.age < 0.2 && !less) {
      c.save()
      c.translate(p.x, p.y + 45)
      c.globalAlpha = 1 - p.age / 0.2
      c.strokeStyle = '#fffbe2'
      c.lineWidth = 9
      c.lineCap = 'round'
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5,
          r = 70 + p.age * 520
        c.beginPath()
        c.moveTo(r * Math.cos(a), r * 0.6 * sin(a))
        c.lineTo((r + 38) * Math.cos(a), (r + 38) * 0.6 * sin(a))
        c.stroke()
      }
      c.restore()
    }
    c.save()
    c.globalAlpha = clamp((1.1 - p.age) * 4, 0, 1)
    c.translate(p.x, Math.max(175, p.y + 30 - (less ? 0 : p.age * 62)))
    c.scale(s, s)
    c.rotate(-0.05)
    label(p.text, 0, 0, 46, p.kind ? '#ff9ccb' : '#ffe15a', 'center', 11)
    c.restore()
  }
}

export { fxPrepare, pizzaSpill, fxStomp, fxTick, fxFoe, fxPose, fxLetter, fxHero, fxAir, fxWorld, fxReset }
