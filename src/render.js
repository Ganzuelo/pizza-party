import {
  world,
  rooms,
  W,
  art,
  characters,
  c,
  H,
  sin,
  clamp,
  less,
  ground,
  profiles,
  abs,
  hasNext,
  deadline,
  roomAt,
  $,
  rand,
} from './context.js'
import { grad, label, box, oval, shadow, sprite, pill } from './drawing.js'
import { species } from './enemies.js'
import { signedOff } from './levels.js'
import { drawGhost, drawButton } from './gates.js'
import { drawFinish, drawWipe } from './results.js'
import { fxFoe, fxHero, fxAir, fxWorld, pizzaSpill } from './effects.js'
import { gapAt } from './physics.js'
import { idleFrame, drawAside } from './idle.js'
import { drawBosses } from './battle.js'
import { drawBossHud, bossTip, drawBossBg, drawBoss, drawBossOver } from './boss.js'
import { drawCast } from './cast.js'
import { sampleClip } from './animation.ts'
function background() {
  const cam = Math.round(world.camera)
  for (const [i, r] of rooms.entries()) {
    if (i !== world.level || cam >= r.stop || cam + W <= r.start) continue
    const wall = art[r.theme + 'Wall'],
      w = Math.round((wall.width * 694) / wall.height)
    c.save()
    c.beginPath()
    c.rect(r.start - cam, 0, r.stop - r.start, H)
    c.clip()
    if (r.theme === 'office') {
      // Alternate mirrored copies so the join never shows, however long the room is.
      const pan = Math.floor(cam * 0.207)
      for (let n = Math.floor(pan / w); n * w < pan + W; n++) {
        c.drawImage(n % 2 ? art.backMirror : wall, n * w - pan, 0)
      }
    } else {
      // Pan each single uninterrupted vista from its first to its last pixel.
      const x = Math.round(((r.start - cam) * (w - W)) / (r.stop - r.start - W))
      c.drawImage(wall, x, 0, w, 694)
      c.fillStyle = r.theme === 'meeting' ? '#2e21402b' : '#fff8e722'
      c.fillRect(0, 0, W, 694)
    }
    if (r.tint) {
      c.fillStyle = r.tint
      c.fillRect(0, 0, W, 694)
    }
    c.fillStyle =
      r.theme === 'meeting'
        ? grad(694, 206, '#655178', '#392b55')
        : r.theme === 'kitchen'
          ? grad(694, 206, '#7ebdac', '#cbe2c8')
          : grad(694, 206, '#8da0b6', '#bad2d6')
    c.fillRect(0, 694, W, 206)
    c.fillStyle = '#12092c22'
    c.fillRect(0, 694, W, 11)
    c.restore()
  }
}
function desk() {
  for (const [idx, r] of rooms.entries()) {
    if (idx !== world.level || world.camera >= r.stop || world.camera + W <= r.start) continue
    const a = art[r.theme + 'Desk'],
      w = a.width
    c.save()
    c.beginPath()
    c.rect(r.start, 694, r.stop - r.start, 206)
    c.clip()
    for (let i = 0; r.start + i * w < Math.min(world.camera + W, r.stop); i++) {
      const x = r.start + i * w
      if (x + w < world.camera) continue
      c.save()
      c.translate(x, 694)
      if (i % 2 && r.theme !== 'kitchen') {
        c.translate(w, 0)
        c.scale(-1, 1)
      }
      c.drawImage(a, 0, 0, w + 0.5, 206)
      c.restore()
    }
    c.restore()
  }
  for (const [l, r] of world.gaps) {
    if (l > world.camera + W + 150 || r < world.camera - 150) continue
    c.fillStyle = grad(694, 206, '#42456e', '#241a3b', '#180e26')
    c.fillRect(l, 694, r - l, 206)
    for (const x of [l - 46, r]) {
      c.fillStyle = '#382642'
      c.fillRect(x, 694, 46, 80)
      for (let i = 0; i < 4; i++) {
        c.fillStyle = '#ffcb36'
        c.beginPath()
        c.moveTo(x, 695 + i * 20)
        c.lineTo(x + 46, 695 + i * 20 + 8)
        c.lineTo(x + 46, 704 + i * 20 + 8)
        c.lineTo(x, 704 + i * 20)
        c.fill()
      }
    }
    if (world.hero.pit?.[0] === l) continue
    const signs = Math.max(1, Math.round((r - l) / 600))
    for (let n = 0; n < signs; n++) {
      const mid = l + ((r - l) * (n + 0.5)) / signs
      label('BUDGET CUT', mid, 791, 28, '#ff9878')
      for (let i = 0; i < 3; i++) {
        c.strokeStyle = 'rgba(255,141,113,' + (0.56 + 0.32 * sin(world.anim * 4 - i)) + ')'
        c.lineWidth = 6
        let x = mid,
          y = 820 + i * 21
        c.beginPath()
        c.moveTo(x - 17, y)
        c.lineTo(x, y + 10)
        c.lineTo(x + 17, y)
        c.stroke()
      }
    }
  }
}
function elevator() {
  const x = world.end - 165,
    y = 241
  box(x - 17, y - 15, 364, 494, 16, grad(y, 500, '#403952', '#291e3e'))
  box(x - 6, y - 6, 342, 480, 9, grad(y, 460, '#fff6dd', '#ce8460', '#955277'))
  box(x + 14, y + 14, 302, 453, 5, '#2d2037')
  let slide = clamp((world.hero.x - world.end + 470) / 320, 0, 1)
  box(x + 32, y + 28, 266, 429, 3, grad(y, 436, '#fffcd9', '#f7c781', '#c47149'))
  for (let i = 0; i < 2; i++) {
    const w = 148 * (1 - slide) + 2
    box(
      i ? x + 315 - w : x + 15,
      y + 17,
      w,
      448,
      2,
      grad(y, 455, '#94b1c4', '#e5f3fa', '#9abbd4', '#6e758e'),
    )
  }
  box(x + 55, y - 85, 220, 70, 15, '#225253', '#f8dc83', 6)
  label('LIFT', x + 165, y - 48, 47, '#c4ffbd')
  box(x - 86, 456, 58, 116, 13, '#493757', '#ffeed2', 3)
  for (const v of [0, 1]) oval(x - 57, 488 + v * 50, 16, 16, v ? '#acf6aa' : '#a9959b')
}
function drawSquash(e) {
  const age = world.t - e.squashedAt
  if (age >= 1.35) return
  const folded = age >= 0.085
  const img =
    species[e.kind].squash === undefined
      ? art[e.kind]
      : art['squash' + (2 * species[e.kind].squash + Number(folded))]
  const w = e.h * (folded ? 1.34 : 1.13),
    h = (w * img.height) / img.width
  c.save()
  c.globalAlpha = clamp((1.35 - age) / 0.36, 0, 1)
  shadow(e.x, e.y, w * 0.56)
  if (species[e.kind].squash === undefined) {
    c.save()
    c.translate(e.x, e.y)
    c.scale(1, folded ? 0.23 : 0.52)
    sprite(img, 0, 0, h, -e.dir)
    c.restore()
  } else sprite(img, e.x, e.y + 2, h, -e.dir)
  if (folded && !less) {
    // Orbit three little cartoon stars above the flattened character.
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + age * 7
      c.save()
      c.translate(e.x + w * 0.31 * Math.cos(a), e.y - h - 22 + sin(a) * 12)
      c.rotate(a * 0.58)
      c.beginPath()
      for (let j = 0; j < 10; j++) {
        const r = j % 2 ? 7 : 15,
          k = (j * Math.PI) / 5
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
  c.restore()
}
function drawChair(a) {
  const age = a.hit === null ? 0 : world.t - a.hit
  if (age > 0.52) return
  c.save()
  if (a.hit === null) {
    shadow(a.x, ground, 98)
    if (!less)
      for (let i = 0; i < 3; i++) {
        const w = 26 + 11 * i + 7 * sin(world.anim * 15 + i),
          x = a.x - a.dir * (93 + 7 * i)
        box(x - (a.dir > 0 ? w : 0), ground - 52 - 30 * i, w, 6, 3, '#ffdf84')
      }
  } else {
    c.globalAlpha = 1 - age / 0.52
    c.translate(a.x + age * 330, ground - 104 - 590 * age + 1510 * age * age)
    if (!less) c.rotate(7 * age)
    c.translate(-a.x, 104 - ground)
  }
  sprite(art.chair, a.x, ground, 210, -a.dir)
  c.restore()
}
function drawPot(p) {
  const x = p.x,
    y = ground - 94
  shadow(x, ground, 112)
  if (p.heat > 0) {
    const rise = 217 * p.heat
    const f = grad(y - rise, rise, '#fff8e9a0', '#ffffffef', '#ffbb62c9')
    box(x - 45, y - rise, 90, rise + 10, 21, f)
    for (let i = 0; i < 13; i++) {
      const r = (i / 13 + (less ? 0 : world.t * 1.85)) % 1
      const width = (21 + 24 * r) * p.heat
      oval(x + 31 * sin(i * 8 + r * 4), y - rise * r, width, width * 0.85, '#fffaf1be')
    }
    for (let i = -1; i <= 1; i++) {
      c.beginPath()
      c.strokeStyle = '#ff914ac9'
      c.lineWidth = 6
      for (let j = 0; j <= 22; j++)
        c.lineTo(x + 29 * i + sin(j * 0.48 + world.t * 8) * 6, y - (j * rise) / 25)
      c.stroke()
    }
  }
  if (p.warning) {
    const r = less ? 24 : 24 + sin(16 * world.t) * 2
    oval(x, y - 63, r + 4, r + 4, '#652439')
    oval(x, y - 63, r, r, '#ffbe30')
    label('!', x, y - 62, 40, '#5e1d2b')
  }
  sprite(art.pot, x + (p.warning && !less ? sin(world.t * 50) * 3 : 0), ground, 121)
}
function drawPlatform(p) {
  if (rooms[p.room].theme === 'office') {
    c.drawImage(art['book' + (p.id % 2)], p.x, p.y - 2, p.w, p.w * 0.204)
    return
  }
  if (p.y > H) return
  if (!signedOff(p)) {
    drawGhost(p)
    return
  }
  c.save()
  if (p.trigger !== null) {
    const age = world.t - p.trigger
    if (p.falling) c.globalAlpha = clamp(1 - (age - profiles[world.difficulty].collapse) * 3.7, 0, 1)
    else if (!less) c.translate(sin(world.t * 58) * 4, 0)
  }
  c.shadowColor = '#30123566'
  c.shadowBlur = 7
  c.shadowOffsetY = 6
  c.drawImage(rooms[p.room].theme === 'meeting' ? art.laptop : art.box, p.x, p.y - 5, p.w, p.w * 0.25)
  c.shadowColor = 'transparent'
  c.restore()
}
function objects() {
  for (const p of world.platforms) {
    if (p.room !== world.level || p.x > world.camera + W || p.x + p.w < world.camera) continue
    drawPlatform(p)
  }
  for (const b of world.buttons) if (abs(b.x - world.camera - W / 2) < W / 2 + 100) drawButton(b)
  for (const [i, x] of world.flags.entries()) {
    if (x < world.camera - 65 || x > world.camera + W + 65) continue
    let on = i < world.passed
    shadow(x, ground, 69)
    box(x - 29, ground - 17, 58, 19, 8, '#553652')
    box(x - 6, ground - 232, 12, 225, 6, '#6a4760')
    oval(x, ground - 235, 13, 13, '#ffbb2b')
    box(x + 4, ground - 218, 86, 62, 7, on ? '#007567' : '#743e87', '#fff2cc', 4)
    if (!on) label('SAVE', x + 47, ground - 185, 27)
    else {
      c.strokeStyle = '#fff7c2'
      c.lineWidth = 10
      c.beginPath()
      c.moveTo(x + 25, ground - 186)
      c.lineTo(x + 42, ground - 171)
      c.lineTo(x + 68, ground - 202)
      c.stroke()
    }
  }
  if (world.camera + W > world.end - 400) elevator()
  if (hasNext(world.level)) drawFinish(world.level)
  for (const a of world.chairs) if (abs(a.x - world.camera - W / 2) < W / 2 + 260) drawChair(a)
  for (const p of world.pots) if (abs(p.x - world.camera - W / 2) < W / 2 + 110) drawPot(p)
  for (const o of world.loot) {
    if (o.taken || o.x < world.camera - 155 || o.x > world.camera + W + 155) continue
    const x = o.x + (o.p ? o.p.x - o.p.base : 0),
      y = o.y + (o.p?.lift ? o.p.y - o.p.rest : 0) + sin(world.anim * 3 + o.x * 0.02) * 7
    if (o.type === 'pizza') {
      c.save()
      c.translate(x, y)
      c.rotate(-0.07 + (less ? 0 : sin(world.anim * 2.8 + o.x * 0.012) * 0.105))
      c.shadowColor = '#6e2b4499'
      c.shadowBlur = 5
      c.shadowOffsetY = 4
      sprite(art.pizza, 0, 40, 80)
      c.restore()
    } else {
      shadow(x, y + 98, 55)
      const f = c.createRadialGradient(x, y, 16, x, y, 126)
      f.addColorStop(0, '#ffff91cc')
      f.addColorStop(1, '#ffdf4e00')
      oval(x, y, 126, 126, f)
      sprite(art.coffee, x, y + 78, 159)
    }
  }
  for (const e of world.foes) {
    if (e.room !== world.level || e.x < world.camera - 170 || e.x > world.camera + W + 170) continue
    if (e.dead) {
      if (e.squashedAt !== null) drawSquash(e)
      continue
    }
    fxFoe(e)
  }
}
function player() {
  const h = world.hero,
    x = h.x,
    y = h.y
  if (!gapAt(x)) shadow(x, ground, Math.max(53, 119 - (ground - y) * 0.13))
  if (h.support) shadow(x, y, 98)
  const boss = world.boss?.stage === 'defeat' ? world.boss : null
  if (h.on && (world.clear || boss)) {
    const clip = boss ? characters.heroes[world.player1].bossCelebration ?? 'bossJumpAndSettle' : 'celebrate'
    const pose = sampleClip(clip, boss ? boss.celebration ?? 0 : world.clear.celebration, 0, less)
    sprite(art[pose.name], x, y - pose.lift, pose.height, h.dir)
    return
  }
  if (!h.pit && h.clip !== 'impact' && h.immune && Math.floor(h.immune * 12) % 2) c.globalAlpha = 0.48
  const clip = world.mode === 'lost' && !h.hit ? 'lost' : h.clip
  const pose = clip ? sampleClip(clip, h.elapsed, h.stride, less) : null
  const img = pose ? art[pose.name] : idleFrame(h.rest)
  const height = pose?.height ?? 218
  if (!h.pit && h.boost > 0) {
    const g = c.createRadialGradient(x, y - 116, 50, x, y - 116, 163)
    g.addColorStop(0, '#ffff81')
    g.addColorStop(1, '#ff9d1800')
    oval(x, y - 116, 163, 163, g)
    for (let i = 0; i < 6; i++) {
      let d = (world.anim * 850 + i * 71) % 162
      box(x - h.dir * (60 + d) - 21, y - 38 - i * 19, 55, 7, 4, '#ffef86')
    }
  }
  fxHero(img, x, y - (pose?.lift ?? 0), height, h.dir)
  c.globalAlpha = 1
}
function heart(x, y, full) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.moveTo(0, 17)
  c.bezierCurveTo(-8, 9, -27, -1, -19, -15)
  c.bezierCurveTo(-14, -22, -4, -20, 0, -13)
  c.bezierCurveTo(5, -20, 15, -22, 20, -13)
  c.bezierCurveTo(26, -2, 10, 10, 0, 17)
  c.fillStyle = full ? grad(-19, 37, '#ffaaa0', '#ff454f', '#dc1233') : '#735471'
  c.fill()
  c.lineWidth = 2
  c.strokeStyle = full ? '#b82142' : '#382341'
  c.stroke()
  if (full) oval(-10, -12, 5, 2, '#ffdbcc')
  c.restore()
}
function hud() {
  const compact = matchMedia('(pointer:coarse),(max-width:800px)').matches,
    portrait = innerHeight > innerWidth
  const n = portrait ? 0 : world.mode === 'play' ? 3 : 2
  const x = W - 28 - (portrait ? 116 : compact ? 91 : 72) * n - 233
  pill(28, 25, 323, 65)
  for (let i = 0; i < 3; i++) heart(68 + 48 * i, 59, i < world.hero.hp)
  box(201, 39, 2, 37, 1, '#bb97b4')
  sprite(art.pizza, 240, 84, 53)
  label('× ' + world.slices, 270, 60, 34, '#fff', 'left')
  const sec = Math.floor(world.t),
    ot = sec >= deadline
  pill(x, 25, 221, 65)
  oval(x + 37, 57, 19, 19, '#ffcb38')
  c.strokeStyle = '#5b3028'
  c.lineWidth = 4
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(x + 37, 45)
  c.lineTo(x + 37, 57)
  c.lineTo(x + 46, 61)
  c.stroke()
  label(
    ot
      ? 'OT +' + (sec - deadline) + 's'
      : '4:' + (60 - Math.ceil((deadline - sec) / 60)) + ':' + String(sec % 60).padStart(2, '0'),
    x + 131,
    60,
    ot ? 30 : 35,
    ot ? '#ffb593' : '#fff',
  )
  if (world.boss) {
    drawBossHud()
    return
  }
  const len = 365,
    px = 800 - len / 2
  pill(px - 21, 36, len + 42, 41)
  box(px, 50, len, 13, 6, '#1c102b')
  const zone = rooms[roomAt(world.hero.x)]
  label('Level ' + (world.level + 1) + ': ' + zone.name, 800, 102, 30, '#fff9eb', 'center', 8)
  const from = world.level ? rooms[world.level].start + 140 : 318,
    span = world.finishes[world.level] - from
  let progress = clamp((world.hero.x - from) / span, 0, 1)
  box(px, 50, Math.max(8, len * progress), 13, 6, '#6ce7c3')
  for (let x of world.flags)
    if (x > from && x < from + span) oval(px + ((x - from) / span) * len, 56, 4, 4, '#fffaea')
  oval(px + len * progress, 56, 11, 11, '#ffcb39')
  if (world.hero.boost) {
    box(49, 100, 277, 15, 8, '#382042')
    box(51, 102, (273 * world.hero.boost) / 4.5, 11, 6, '#ffcd41')
  }
  if (world.toastTime > 0 && world.mode === 'play' && !portrait && !world.hero.pit && world.hero.y > 246) {
    c.font = '32px Lilita'
    const w = c.measureText(world.toast).width + 60
    pill(800 - w / 2, 803, w, 62)
    label(world.toast, 800, 836, 32)
  }
}
// The camera leads the jump at the top of a binder. Keep the horizon stable
// on ordinary desk jumps and scroll the windows less than the foreground.
function liftCamera(y) {
  const rise = Math.max(0, 410 - y)
  return Math.round(rise < 160 ? (rise * rise) / 320 : rise - 80)
}
function drawTitle() {
  c.drawImage(art.title, 0, 0, W, H)
  if (less) return
  c.save()
  c.fillStyle = '#fffef2'
  c.shadowColor = '#ffdb55'
  c.shadowBlur = 12
  for (const [x, y, delay] of [
    [595, 268, 0],
    [833, 55, 0.7],
    [1025, 235, 1.3],
    [641, 558, 2.2],
    [1084, 386, 3],
    [889, 550, 3.6],
  ]) {
    const phase = (world.anim + delay) % 4.5
    if (phase > 0.72) continue
    const glow = sin((Math.PI * phase) / 0.72),
      r = glow * 22
    c.globalAlpha = glow
    c.beginPath()
    c.moveTo(x, y - r)
    for (const [dx, dy] of [
      [0.8, 0],
      [0, 1],
      [-0.8, 0],
      [0, -1],
    ])
      c.quadraticCurveTo(x, y, x + dx * r, y + dy * r)
    c.fill()
  }
  c.restore()
}
function render() {
  if (world.mode === 'ready') {
    drawTitle()
    return
  }
  if (world.mode === 'select') {
    drawCast()
    return
  }
  if (world.mode === 'bosses') {
    drawBosses()
    return
  }
  const shift = world.boss ? 0 : liftCamera(world.hero.y)
  const r = world.hero.rest
  const aside =
    world.mode === 'play' && !world.boss && r.lines && r.age >= 0.45 && r.age < r.end ? r.lines : null
  const message =
    world.mode === 'play'
      ? world.boss
        ? bossTip()
        : aside
          ? aside.join(' ')
          : world.toastTime > 0
            ? world.toast
            : ''
      : ''
  if ($('#phoneToast').textContent !== message) $('#phoneToast').textContent = message
  if (world.boss) drawBossBg()
  else {
    background()
    fxAir()
  }
  c.save()
  c.translate(-Math.round(world.camera) + (world.shake ? rand(-5, 5) : 0), shift)
  if (world.boss) drawBoss()
  else {
    desk()
    objects()
  }
  if (world.hero.hit?.lost) pizzaSpill(world.hero.hit)
  player()
  if (world.boss) drawBossOver()
  for (const q of world.particles) {
    c.globalAlpha = clamp((q.life / q.max) * 1.8, 0, 1)
    oval(q.x, q.y, q.r, q.r, q.color)
  }
  fxWorld()
  c.restore()
  if (!world.clear?.open) hud()
  if (aside && innerWidth >= innerHeight) drawAside(aside, shift)
  drawWipe()
}

export { render }
