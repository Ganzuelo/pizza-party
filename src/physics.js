import {
  less,
  rand,
  world,
  down,
  sin,
  profiles,
  abs,
  clamp,
  ground,
  deadline,
  rooms,
  hasNext,
  H,
  W,
} from './context.js'
import { restPose, updateIdle } from './idle.js'
import { updateBusPeek } from './bus-window.js'
import { note, music, jingle } from './audio.js'
import { state, respawn, tell } from './session.js'
import { showPitSign } from './pit-sign.js'
import { fxStomp, fxTick } from './effects.js'
import { signedOff, updateButtons } from './levels.js'
import { bossStep, bossBounds } from './boss.js'
import { wipeTick, finishLevel } from './results.js'
import { moveEnemies, enemyTop, letterHits, species, contact } from './enemies.js'
import { moveTraffic, checkTraffic, trafficRoofAt } from './traffic.js'
import { moveForeground } from './foreground.js'
import { updateMotion } from './animation.ts'
function burst(x, y, n, colors = ['#ffe255', '#ff9665', '#fff'], speed = 315) {
  for (let i = 0; i < (less ? n / 3 : n); i++) {
    const life = rand(0.26, 0.68)
    world.particles.push({
      x,
      y,
      vx: rand(-speed, speed),
      vy: rand(-speed * 1.7, 40),
      life,
      max: life,
      r: rand(4, 12),
      color: colors[i % colors.length],
    })
  }
}
function hurt(pit = false, reason = 'That could’ve been an email.') {
  const h = world.hero
  if (!pit && h.immune > 0) return
  h.rest = restPose()
  h.ducking = false
  h.hp--
  world.shake = less ? 0 : 0.22
  note(270, 0.32, 0.23, 0, 'triangle', 65)
  if (h.hp <= 0) {
    state('lost')
    return
  }
  if (pit) {
    respawn(world.safe)
    const { fall } = rooms[world.level]
    if (fall) tell(fall)
    else showPitSign()
    return
  }
  burst(h.x, h.y - 112, 11, ['#ff6561', '#fff8df'])
  h.immune = 1.9
  h.lock = 0.17
  h.vx = -h.dir * 348
  h.vy = -532
  h.on = false
  h.support = null
  tell(reason, 1.25)
}
function gapAt(x, edge = 0) {
  return world.gaps.some(([a, b]) => x > a - edge && x < b + edge)
}
function flatten(e) {
  e.dead = true
  e.squashedAt = world.t
  world.stomps++
  fxStomp(e)
  // The first compressed pose meets the player's shoes. Launch immediately.
  world.hero.bounce = 0.18
  world.hero.y = e.y - e.h * 0.81
  world.hero.vy = down('jump') ? -1300 : -950
  world.hero.coyote = world.hero.buffer = 0
  world.hero.on = false
  world.hero.support = null
  note(e.kind === 'scope' ? 390 : 285, 0.115, 0.24, 0, 'triangle', 65)
  note(e.kind === 'scope' ? 540 : 410, 0.17, 0.17, 0.065, 'sine', e.kind === 'scope' ? 940 : 750)
  burst(
    e.x,
    e.y - e.h * 0.33,
    7,
    e.kind === 'scope' ? ['#ff65ac', '#ffd567'] : ['#dbd7ff', '#ffb346'],
    206,
  )
}
function moveRoomProps(dt) {
  for (const p of world.platforms) {
    const lastY = p.y,
      age = p.trigger === null ? 0 : world.t - p.trigger
    const x = p.base + sin(world.t * 2.25) * p.travel
    p.dx = x - p.x
    p.x = x
    p.y = p.rest + p.lift * sin(p.rate * world.t + p.phase)
    p.falling = age > profiles[world.difficulty].collapse
    if (p.falling) {
      p.y += 1600 * (age - profiles[world.difficulty].collapse) ** 2
      if (world.hero.support === p) {
        world.hero.support = null
        world.hero.on = false
      }
      if (age > 2.1) {
        p.trigger = null
        p.falling = false
        p.y = p.rest
      }
    }
    if (world.hero.support === p && !signedOff(p)) {
      world.hero.support = null
      world.hero.on = false
    }
    p.dy = p.trigger === null && !p.lift ? 0 : p.y - lastY
  }
  for (const a of world.chairs) {
    if (a.hit !== null) continue
    a.x += dt * a.speed * a.dir
    if (abs(a.x - a.home) >= a.range) {
      a.dir *= -1
      a.x = a.home - a.dir * a.range
    }
  }
  for (const p of world.pots) {
    const phase = (world.t + p.phase) % 3.35,
      wasWarning = p.warning
    p.warning = phase >= 1.52 && phase < 2.28
    p.heat = clamp(Math.min((phase - 2.28) / 0.19, (3.35 - phase) / 0.23), 0, 1)
    if (p.warning && !wasWarning && abs(world.hero.x - p.x) < 835) note(680, 0.16, 0.09, 0, 'sine', 910)
  }
}
function checkRoomHazards(old) {
  const h = world.hero
  for (const a of world.chairs) {
    if (a.hit !== null || abs(a.x - h.x) > 97 || h.y < 536 || h.y > ground + 30) continue
    const bounce = h.vy > 0 && old <= 571
    if (bounce || h.boost) {
      a.hit = world.t
      if (bounce) {
        h.vy = down('jump') ? -1420 : -1080
        h.on = false
        h.support = null
        h.coyote = 0
      }
      burst(a.x, ground - 130, 10, ['#ffd347', '#fff9df'], 230)
      note(230, 0.28, 0.19, 0, 'triangle', 912)
    } else if (!h.immune) hurt(false, 'Runaway chair!')
  }
  if (h.immune || h.boost || world.mode !== 'play') return
  for (const p of world.pots) {
    const dist = abs(h.x - p.x)
    if (
      (dist < 98 && h.y > ground - 94) ||
      (p.heat > 0 && dist < 78 && h.y > ground - 94 - p.heat * 217)
    ) {
      hurt(false, p.heat ? 'Steam burn! Wait for the pause.' : 'Hot pot! Jump over it.')
      break
    }
  }
}
function tick(dt) {
  simulate(dt)
  updateMotion(world.hero, dt)
}
function simulate(dt) {
  const h = world.hero
  if (world.boss?.stage === 'defeat') {
    if (h.on) world.boss.celebration = (world.boss.celebration ?? 0) + dt
    world.anim += dt
    bossStep(dt)
    updateParticles(dt)
    return
  }
  world.t += dt
  world.anim += dt
  wipeTick(dt)
  fxTick(dt)
  music()
  world.shake = Math.max(0, world.shake - dt)
  world.toastTime -= dt
  if (!world.boss && world.t >= deadline && world.t - dt < deadline)
    tell('Unpaid overtime starts now', 3)
  if (!world.boss) moveRoomProps(dt)
  moveEnemies(dt)
  if (!world.boss) {
    moveTraffic(dt)
    moveForeground(dt)
  }
  // Once the late-jump window closes, keep the fall inside the gap, clear of contacts.
  if (h.pit && !h.coyote) {
    const [left, right] = h.pit
    const margin = Math.min(100, (right - left) / 2)
    h.x += (clamp(h.x, left + margin, right - margin) - h.x) * (1 - Math.exp(-dt * 12))
    h.vy += dt * 4650
    h.y += dt * h.vy
    updateParticles(dt)
    if (h.y > H + 236) {
      h.pit = null
      hurt(true)
      if (world.mode === 'lost') h.y = ground
    }
    return
  }
  for (const k of ['lock', 'immune', 'boost', 'buffer', 'coyote']) h[k] = Math.max(0, h[k] - dt)
  if (h.on) {
    h.coyote = 0.115
    if (h.support) {
      h.x += h.support.dx
      h.y += h.support.dy
    }
  }
  const lastSupport = h.support
  const duck = down('duck')
  const dir = Number(down('right')) - Number(down('left')),
    speed = h.on && duck && !h.buffer ? 0 : h.boost ? 845 : 620
  if (dir && h.lock === 0) h.dir = dir
  const accel = (h.on ? 4580 : 3350) * dt
  if (!h.lock) h.vx += clamp(dir * speed - h.vx, -accel, accel)
  if (h.buffer && h.coyote) {
    h.pit = null
    h.vy = -1560
    h.coyote = h.buffer = 0
    h.on = false
    h.support = null
    note(332, 0.25, 0.14, 0, 'triangle', 890)
    burst(h.x, h.y - 12, 6, ['#fffde0'], 110)
  }
  let old = h.y
  h.x = world.boss
    ? clamp(h.x + h.vx * dt, ...bossBounds())
    : clamp(
        h.x + h.vx * dt,
        rooms[world.level].start + 68,
        hasNext(world.level) ? world.finishes[world.level] : world.end,
      )
  h.vy += dt * (h.vy < 0 && !down('jump') && h.vy < -700 ? 5670 : 3210)
  h.y += dt * h.vy
  h.on = false
  h.support = null
  if (h.vy >= 0) {
    for (const p of world.platforms) {
      if (
        !p.falling &&
        signedOff(p) &&
        h.x > p.x - 24 &&
        h.x < p.x + p.w + 24 &&
        (p === lastSupport || old <= p.y - p.dy) &&
        h.y >= p.y
      ) {
        h.y = p.y
        h.support = p
        h.on = true
        if (p.fragile && p.trigger === null) {
          p.trigger = world.t
          note(365, 0.14, 0.11, 0, 'triangle', 202)
        }
      }
    }
    const roof = trafficRoofAt(h.x, old, h.y, lastSupport)
    if (roof) {
      h.y = roof.y
      h.support = roof
      h.on = true
    }
    if (old <= ground && h.y >= ground) {
      const pit = world.gaps.find(([l, r]) => h.x > l + 21 && h.x < r - 21)
      if (pit) {
        h.pit = pit
        // Even if we took the high route, retry this gap from a short run-up.
        world.safe =
          pit[2] ?? (h.vx >= 0 ? pit[0] - 235 : Math.min(pit[1] + 235, world.finishes[world.level] - 60))
      } else {
        h.y = ground
        h.on = true
      }
    }
    if (h.on) {
      if (h.vy > 670) burst(h.x, h.y - 4, 5, ['#faf4df'], 114)
      h.vy = 0
      if (h.y === ground && !gapAt(h.x, 110)) world.safe = h.x
    }
  }
  h.ducking = h.on && !h.lock && duck
  if (h.pit) {
    if (!h.coyote) {
      // Keep falling through the reaction, even after stepping off a ledge.
      h.vx = h.boost = 0
      h.vy = clamp(h.vy, 450, 550)
    }
    updateParticles(dt)
    return
  }
  if (h.on && abs(h.vx) > 60) {
    h.stride += (dt * abs(h.vx)) / 296
    if (!less && Math.random() < dt * 12) burst(h.x - h.dir * 72, h.y - 8, 1, ['#fff2de'], 56)
  }
  if (!world.boss) updateButtons()
  updateIdle(dt)
  if (world.boss) {
    bossStep(dt)
    updateParticles(dt)
    return
  }
  for (const o of world.loot) {
    const ox = o.x + (o.p ? o.p.x - o.p.base : 0)
    const oy = o.y + (o.p?.lift ? o.p.y - o.p.rest : 0)
    if (o.taken || abs(ox - h.x) > 86 || oy < h.y - (h.ducking ? 145 : 205) || oy > h.y + 24) continue
    o.taken = true
    if (o.type === 'coffee') {
      world.coffees++
      h.boost = 4.5
      jingle([440, 554, 659, 880])
      tell('Double espresso! Charge through!', 1.55)
    } else {
      const pitch = [587, 659, 784, 880, 988, 1175, 1319, 1568][world.slices % 8]
      world.slices++
      note(pitch, 0.155, 0.135)
      note(pitch * 1.5, 0.18, 0.08, 0.045)
      if (world.slices % 8 === 0 && h.hp < 3) {
        h.hp++
        jingle([659, 880, 1175], 0.07)
        tell('Whole pizza! +1 heart', 1.4)
      }
    }
    burst(ox, oy, 9)
  }
  checkRoomHazards(old)
  if (world.mode === 'play') checkTraffic()
  if (world.mode !== 'play') return
  updateBusPeek()
  const head = h.y - (h.ducking ? 105 : 153)
  for (const e of world.foes) {
    if (!letterHits(e, head) || (h.immune && !h.boost)) continue
    burst(e.letter.x, e.letter.y, 8, ['#fffdf4', '#e3dccb', '#d3202f'], 230)
    e.letter = null
    contact(e)
    if (world.mode !== 'play') return
  }
  for (const e of world.foes) {
    if (e.dead || head >= e.y - 8) continue
    const top = enemyTop(e, h.x)
    if (h.y < top) continue
    const stomp = h.vy > 0 && old < top + 36
    if (stomp && species[e.kind].stomp) flatten(e)
    else if (h.boost) {
      e.dead = true
      burst(e.x, e.y - e.h * 0.6, 25, ['#ff6097', '#ffe876', '#e8fbff', '#9e62cc'], 405)
      note(180, 0.15, 0.2, 0, 'triangle', 565)
    } else contact(e)
    if (world.mode !== 'play') return
  }
  if (h.x > world.flags[world.passed] && h.y <= ground) {
    world.checkpoint = world.flags[world.passed++]
    world.spillAt = world.t
    jingle([523, 784])
    const [line, important] = world.flagLines[world.passed - 1]
    if (world.toastTime <= 0 || important) tell(line, 1.9)
  }
  if (h.x >= world.finishes[world.level] && (hasNext(world.level) ? h.y <= ground : h.y === ground)) {
    finishLevel()
    return
  }
  world.camera +=
    (clamp(h.x - 480, rooms[world.level].start, rooms[world.level].stop - W) - world.camera) *
    (1 - Math.exp(-dt * 10))
  updateParticles(dt)
}
function updateParticles(dt) {
  for (const q of world.particles) {
    q.life -= dt
    q.x += q.vx * dt
    q.vy += dt * 1020
    q.y += q.vy * dt
  }
  world.particles = world.particles.filter((q) => q.life > 0)
}

export { burst, hurt, tick, gapAt, updateParticles, moveRoomProps }
