import assert from 'node:assert/strict'
import { run } from './browser.mjs'

const freeze = (p) =>
  p.evaluate(() => {
    window.requestAnimationFrame = () => {}
    testGame.world.muted = true
  })

await run(async (page) => {
  const p = await page()
  await p.click('#battle')
  await p.click('[data-difficulty="normal"]')
  await p.click('#max')
  await p.waitForSelector('main[data-mode="bosses"]')
  await p.click('[data-boss="bill"]')
  await p.waitForFunction(() => testGame.world.mode === 'play' && testGame.world.boss?.id === 'bill')
  await freeze(p)

  // 1. Full fight verification:
  //    - Cannot damage Bill while rolling or winding up
  //    - Wind-up locks direction
  //    - Normal jump clears torpedo even beside a wall
  //    - Dizzy Bill cannot hurt the hero, head is reachable with a normal jump, 1 hit per opening
  //    - Round 3 bounces off the wall and comes straight back before getting dizzy
  //    - Every stomp shows a head boop before returning to idle or showing defeat
  const win = await p.evaluate(() => {
    const { world: w, keys, press, tick, step, render, art, ground } = testGame
    let prevStage = ''
    let lockedDir = 0
    let windupLocked = true
    let nonDizzyHits = 0
    let r3WallBounces = 0
    let prevBounces = 0
    let dizzyDamage = 0
    let touchedDizzy = false
    const recoveries = new Set()
    let defeatPoseDrawn = false
    const spinFrames = new Set()
    const boops = []
    const warnings = new Set()
    let wallDodgeCleared = false
    const ctx = document.querySelector('canvas').getContext('2d')
    const drawImage = ctx.drawImage

    const sampleDraw = () => {
      const drawn = new Set()
      ctx.drawImage = function (img, ...args) {
        drawn.add(img)
        drawImage.call(this, img, ...args)
      }
      try {
        render()
      } finally {
        ctx.drawImage = drawImage
      }
      return drawn
    }

    // First test wall dodge: stand right against the left wall for round 1's torpedo.
    for (let i = 0; i < 20000 && w.mode === 'play'; i++) {
      keys.clear()
      const b = w.boss
      if (b.stage === 'windup') {
        const drawn = sampleDraw()
        if (drawn.has(art.billPoint)) warnings.add('point')
        if (drawn.has(art.billSpinUp)) warnings.add('spin-up')
      }
      if (b.stage === 'windup' && prevStage !== 'windup') lockedDir = b.dir
      if (b.stage === 'windup' && b.dir !== lockedDir) windupLocked = false
      if (b.hits === 2 && b.stage === 'torpedo' && b.bounces > prevBounces) r3WallBounces++
      prevBounces = b.bounces

      if (b.stage === 'roll' || b.stage === 'windup') {
        if (b.hits === 0 && !wallDodgeCleared) {
          // Hold against the left wall to prove the hero has room to dodge beside a wall.
          if (w.hero.x > 75) keys.add('left')
        } else {
          const safe = b.x > 800 ? 460 : 1140
          const d = safe - w.hero.x
          if (Math.abs(d) > 35) keys.add(d > 0 ? 'right' : 'left')
          if (Math.abs(b.x - w.hero.x) < 280 && w.hero.on) press('jump')
          if (!w.hero.on) keys.add('jump')
        }
      } else if (b.stage === 'torpedo') {
        const approaching = (b.x - w.hero.x) * b.dir < 0
        if (approaching && Math.abs(b.x - w.hero.x) < 320) {
          if (w.hero.on) press('jump')
          keys.add('jump')
          if (b.hits === 0 && w.hero.x < 140) wallDodgeCleared = true
        }
        if (!w.hero.on) {
          keys.add('jump')
          keys.add(b.dir > 0 ? 'left' : 'right')
        }
        const drawn = sampleDraw()
        for (let f = 0; f < 4; f++) if (drawn.has(art['billSpin' + f])) spinFrames.add(f)
      } else if (b.stage === 'dizzy') {
        // First time dizzy, briefly walk right into dizzy Bill to prove he can't hurt the hero.
        const d = b.x - w.hero.x
        if (!touchedDizzy) {
          if (Math.abs(d) > 20) keys.add(d > 0 ? 'right' : 'left')
          else touchedDizzy = true
        } else {
          if (Math.abs(d) > 25) keys.add(d > 0 ? 'right' : 'left')
          if (Math.abs(d) < 220 && w.hero.on) press('jump')
          if (w.hero.y > ground - 265) keys.add('jump')
        }
      }

      const beforeHits = b.hits
      const beforeHp = w.hero.hp
      prevStage = b.stage
      tick(step)
      if (prevStage !== 'dizzy' && w.boss.hits > beforeHits) nonDizzyHits++
      if (prevStage === 'dizzy' && w.hero.hp < beforeHp) dizzyDamage++
      if (w.boss.hits > beforeHits && sampleDraw().has(art.billHeadBoop)) boops.push(w.boss.hits)
      if (w.boss.stage === 'hit') {
        const drawn = sampleDraw()
        if (drawn.has(art.ceo2) || drawn.has(art.ceo3)) throw Error('Pizza appeared during boop recovery')
        if (drawn.has(art.ceo0)) recoveries.add(w.boss.hits)
      }
      if (w.boss.stage === 'defeat' && !defeatPoseDrawn) defeatPoseDrawn = sampleDraw().has(art.ceo3)
    }

    return {
      mode: w.mode,
      hits: w.boss.hits,
      hp: w.hero.hp,
      windupLocked,
      nonDizzyHits,
      r3WallBounces,
      dizzyDamage,
      touchedDizzy,
      recoveries: [...recoveries],
      defeatPoseDrawn,
      spinFrames: [...spinFrames],
      warnings: [...warnings],
      boops,
      wallDodgeCleared,
    }
  })

  assert.equal(win.mode, 'won')
  assert.equal(win.hits, 3)
  assert.equal(win.hp, 3, 'Should dodge every spin without taking damage')
  assert.equal(win.windupLocked, true, 'Wind-up direction must lock')
  assert.equal(win.nonDizzyHits, 0, 'Bill must only take damage while dizzy')
  assert.equal(win.dizzyDamage, 0, 'Dizzy Bill must not hurt the hero')
  assert.equal(win.touchedDizzy, true)
  assert.equal(win.wallDodgeCleared, true, 'Hero must be able to dodge beside a wall')
  assert.equal(win.r3WallBounces, 1, 'Round 3 must bounce off the wall once and come straight back')
  assert.deepEqual(win.recoveries, [1, 2], 'Bill should return to idle after both non-final boops')
  assert.equal(win.defeatPoseDrawn, true, 'Defeat must show pizza on Bill’s head (ceo3)')
  assert.deepEqual(win.warnings, ['point', 'spin-up'])
  assert.deepEqual(win.spinFrames, [0, 1, 2, 3])
  assert.deepEqual(win.boops, [1, 2, 3])
  assert.equal(await p.textContent('#title'), 'Quarter Ended')

  // 2. Jumping on Bill while rolling/winding up cannot damage him, and retry resets cleanly.
  const noRollDamage = await p.evaluate(() => {
    const { world: w, keys, tick, step, enterBoss, ground } = testGame
    w.mode = 'play'
    enterBoss('bill', true)
    // Put Bill in roll and drop the hero onto his head.
    Object.assign(w.boss, { stage: 'roll', x: 800, age: 0 })
    Object.assign(w.hero, { x: 800, y: ground - 210, on: false, vy: 250 })
    tick(step)
    const hitsAfterRollStomp = w.boss.hits
    // Also check windup.
    Object.assign(w.boss, { stage: 'windup', x: 800, age: 0 })
    Object.assign(w.hero, { x: 800, y: ground - 210, on: false, vy: 250, immune: 0 })
    tick(step)
    return { hitsAfterRollStomp, hitsAfterWindupStomp: w.boss.hits }
  })
  assert.deepEqual(noRollDamage, { hitsAfterRollStomp: 0, hitsAfterWindupStomp: 0 })

  // 3. Difficulty changes both wind-up duration and dizzy opening duration.
  const timings = {}
  for (const diff of ['easy', 'normal', 'hard']) {
    timings[diff] = await p.evaluate((difficulty) => {
      const { world: w, keys, press, tick, step, enterBoss } = testGame
      w.difficulty = difficulty
      w.mode = 'play'
      enterBoss('bill', true)
      let windup = 0
      let dizzy = 0
      for (let i = 0; i < 6000 && w.mode === 'play'; i++) {
        keys.clear()
        const b = w.boss
        if (b.stage === 'roll' || b.stage === 'windup') {
          const d = 800 - w.hero.x
          if (Math.abs(d) > 30) keys.add(d > 0 ? 'right' : 'left')
        }
        if (b.stage === 'torpedo') {
          const approaching = (b.x - w.hero.x) * b.dir < 0
          if (approaching && Math.abs(b.x - w.hero.x) < 320) {
            if (w.hero.on) press('jump')
            keys.add('jump')
          }
        }
        if (b.stage === 'windup') windup += step
        if (b.stage === 'dizzy') dizzy += step
        if (dizzy > 0 && b.stage === 'roll') break
        tick(step)
      }
      return { windup, dizzy }
    }, diff)
  }
  assert.ok(timings.easy.windup > timings.normal.windup && timings.normal.windup > timings.hard.windup)
  assert.ok(timings.easy.dizzy > timings.normal.dizzy && timings.normal.dizzy > timings.hard.dizzy)
  await p.close()

  // 4. Reduced-motion mode has no screen shake and no fast spinning.
  const rm = await page({ reducedMotion: 'reduce' })
  await rm.click('#battle')
  await rm.click('#max')
  await rm.waitForSelector('main[data-mode="bosses"]')
  await rm.click('[data-boss="bill"]')
  await rm.waitForFunction(() => testGame.world.mode === 'play' && testGame.world.boss?.id === 'bill')
  await freeze(rm)
  const reduced = await rm.evaluate(() => {
    const { world: w, keys, press, tick, step, render, art, ground } = testGame
    let maxShake = 0
    const spinSprites = new Set()
    const ctx = document.querySelector('canvas').getContext('2d')
    const drawImage = ctx.drawImage
    for (let i = 0; i < 12000 && w.mode === 'play' && w.boss.hits < 1; i++) {
      keys.clear()
      const b = w.boss
      if (b.stage === 'torpedo') {
        const approaching = (b.x - w.hero.x) * b.dir < 0
        if (approaching && Math.abs(b.x - w.hero.x) < 320) {
          if (w.hero.on) press('jump')
          keys.add('jump')
        }
        ctx.drawImage = function (img, ...args) {
          for (let f = 0; f < 4; f++) if (img === art['billSpin' + f]) spinSprites.add(f)
          drawImage.call(this, img, ...args)
        }
        try {
          render()
        } finally {
          ctx.drawImage = drawImage
        }
      } else if (b.stage === 'dizzy') {
        const d = b.x - w.hero.x
        if (Math.abs(d) > 25) keys.add(d > 0 ? 'right' : 'left')
        if (Math.abs(d) < 220 && w.hero.on) press('jump')
        if (w.hero.y > ground - 265) keys.add('jump')
      }
      tick(step)
      maxShake = Math.max(maxShake, w.shake)
    }
    return { hits: w.boss.hits, maxShake, spinSprites: [...spinSprites] }
  })
  assert.equal(reduced.hits, 1)
  assert.equal(reduced.maxShake, 0, 'Reduced-motion mode must have no screen shake')
  assert.deepEqual(reduced.spinSprites, [0], 'Reduced-motion mode must not fast-spin through frames')
  await rm.close()

  console.log('Bill Yonaire tornado spin fight, wall dodge, difficulty and reduced motion passed')
})
