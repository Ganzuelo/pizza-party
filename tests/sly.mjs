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
  await p.click('[data-boss="sly"]')
  await p.waitForFunction(() => testGame.world.mode === 'play' && testGame.world.boss?.id === 'sly')
  await freeze(p)

  // 1. Circle cannot be hit, warning locks spot, dodging works, round 3 dives twice before opening, 3 hits win.
  const win = await p.evaluate(() => {
    const { world: w, keys, press, tick, step, render, art, ground } = testGame
    let triedCircleJump = false
    let circleHits = 0
    let r3Dives = 0
    let prevStage = ''
    let warningLocked = true
    let lockedX = null
    const stages = new Set()
    let dazedOnMiss = false
    const seatedStages = new Set()
    const seatedStarFrames = []
    const ctx = document.querySelector('canvas').getContext('2d')
    const drawImage = ctx.drawImage

    for (let i = 0; i < 16000 && w.mode === 'play'; i++) {
      keys.clear()
      const b = w.boss
      stages.add(b.stage)
      if (b.stage === 'warning' && prevStage !== 'warning') lockedX = b.targetX
      if (b.stage === 'warning' && b.targetX !== lockedX) warningLocked = false
      if (b.hits === 2 && b.stage === 'dive' && prevStage !== 'dive') r3Dives++
      prevStage = b.stage

      if (b.stage === 'circle') {
        // Jump right under Sly while circling to verify Sly can't be hit while circling.
        const d = b.x - w.hero.x
        if (Math.abs(d) > 20) keys.add(d > 0 ? 'right' : 'left')
        if (Math.abs(d) < 80 && w.hero.on) {
          press('jump')
          triedCircleJump = true
        }
        keys.add('jump')
        if (b.hits > 0 && !triedCircleJump) circleHits++
      } else if (b.stage === 'warning' || b.stage === 'dive') {
        const safe = b.targetX > 800 ? b.targetX - 280 : b.targetX + 280
        const d = safe - w.hero.x
        if (Math.abs(d) > 30) keys.add(d > 0 ? 'right' : 'left')
      } else if (b.stage === 'open') {
        const d = b.x - w.hero.x
        if (Math.abs(d) > 25) keys.add(d > 0 ? 'right' : 'left')
        if (Math.abs(d) < 220 && w.hero.on) press('jump')
        if (w.hero.y > b.y - 115) keys.add('jump')
      }
      const beforeHits = b.hits
      tick(step)
      dazedOnMiss ||= b.dazed > 0
      const landed = prevStage === 'dive' && (b.stage === 'open' || b.stage === 'reclimb')
      const laterInFirstOpening = b.hits === 0 && b.stage === 'open' && seatedStarFrames.length === 1 && b.age >= 0.15
      if (landed || laterInFirstOpening) {
        const stars = []
        ctx.drawImage = function (img, ...args) {
          if (img === art['gull-seated'] && this.getTransform().f === ground) seatedStages.add(b.stage)
          if (img === art['gull-dazed']) {
            const { e, f } = this.getTransform()
            stars.push([e, f])
          }
          drawImage.call(this, img, ...args)
        }
        try {
          render()
        } finally {
          ctx.drawImage = drawImage
        }
        if (b.hits === 0 && b.stage === 'open') seatedStarFrames.push(stars)
      }
      if (prevStage === 'circle' && w.boss.hits > beforeHits) circleHits++
    }
    render()
    return {
      mode: w.mode,
      hits: w.boss.hits,
      hp: w.hero.hp,
      triedCircleJump,
      circleHits,
      warningLocked,
      r3Dives,
      dazedOnMiss,
      seatedStages: [...seatedStages],
      seatedStarFrames,
      stages: [...stages],
    }
  })

  assert.equal(win.mode, 'won')
  assert.equal(win.hits, 3)
  assert.equal(win.hp, 3, 'Should dodge every dive without taking damage')
  assert.equal(win.dazedOnMiss, false, 'A dodged dive must not trigger the airborne dazed pose')
  assert.deepEqual(win.seatedStages, ['open', 'reclimb'], 'Sly sits on the floor after either kind of miss')
  assert.deepEqual(win.seatedStarFrames.map((stars) => stars.length), [2, 2])
  const [landingStars, laterSeatedStars] = win.seatedStarFrames
  for (const [i, position] of landingStars.entries())
    assert.notDeepEqual(position, laterSeatedStars[i], 'Each star must move above seated Sly')
  assert.equal(win.triedCircleJump, true)
  assert.equal(win.circleHits, 0, 'Sly must not be hittable while circling')
  assert.equal(win.warningLocked, true, 'Warning target spot must stay locked')
  assert.equal(win.r3Dives, 2, 'Round 3 must perform two dives before the opening')
  assert.equal(await p.textContent('#title'), 'Roadmap Cleared')

  // 2. Losing in campaign mode restarts Sly with full hearts, not the level.
  const retry = await p.evaluate(() => {
    const { world: w, keys, tick, step, enterBoss, render, art } = testGame
    w.mode = 'play'
    enterBoss('sly', false)
    let dazedAfterDive = false
    let resumedFlight = false
    let satAfterHit = false
    const starFrames = []
    const ctx = document.querySelector('canvas').getContext('2d')
    const drawImage = ctx.drawImage
    const sampleStars = () => {
      const draws = []
      ctx.drawImage = function (img, ...args) {
        if (img === art['gull-dazed']) draws.push(this.getTransform())
        satAfterHit ||= img === art['gull-seated']
        drawImage.call(this, img, ...args)
      }
      try {
        render()
      } finally {
        ctx.drawImage = drawImage
      }
      const [body, ...stars] = draws
      starFrames.push(stars.map(({ e, f }) => [e - body.e, f - body.f]))
    }
    // Stand in the dive spot until defeated.
    for (let i = 0; i < 16000 && w.mode === 'play'; i++) {
      keys.clear()
      if (w.boss.stage === 'warning' || w.boss.stage === 'dive' || w.boss.stage === 'open') {
        const d = w.boss.targetX - w.hero.x
        if (Math.abs(d) > 15) keys.add(d > 0 ? 'right' : 'left')
      }
      const { hp } = w.hero
      const { stage } = w.boss
      tick(step)
      if (stage === 'dive' && hp === 3 && w.hero.hp === 2) {
        dazedAfterDive = w.boss.dazed > 0
        sampleStars()
      }
      if (starFrames.length === 1 && w.boss.dazed > 0 && w.boss.dazed < 0.4) {
        sampleStars()
      }
      if (w.hero.hp === 2 && w.boss.stage === 'open' && !w.boss.dazed) resumedFlight = true
    }
    return { mode: w.mode, bossId: w.boss?.id, dazedAfterDive, starFrames, resumedFlight, satAfterHit }
  })
  assert.equal(retry.mode, 'lost')
  assert.equal(retry.bossId, 'sly')
  assert.equal(retry.dazedAfterDive, true, 'A damaging dive must make Sly dazed')
  assert.equal(retry.satAfterHit, false, 'A damaging dive must keep Sly in the air')
  assert.deepEqual(retry.starFrames.map((stars) => stars.length), [2, 2])
  const [firstStars, laterStars] = retry.starFrames
  for (const [i, position] of firstStars.entries())
    assert.notDeepEqual(position, laterStars[i], 'Each star must move relative to Sly')
  assert.equal(retry.resumedFlight, true, 'The dazed pose must wear off inside the opening')
  await p.click('#again')
  const afterRetry = await p.evaluate(() => ({
    mode: testGame.world.mode,
    bossId: testGame.world.boss?.id,
    hp: testGame.world.hero.hp,
    hits: testGame.world.boss?.hits,
  }))
  assert.deepEqual(afterRetry, { mode: 'play', bossId: 'sly', hp: 3, hits: 0 })

  // 3. Difficulty changes warning and opening durations.
  const timings = {}
  for (const diff of ['easy', 'normal', 'hard']) {
    timings[diff] = await p.evaluate((difficulty) => {
      const { world: w, keys, tick, step, enterBoss } = testGame
      w.difficulty = difficulty
      w.mode = 'play'
      enterBoss('sly', true)
      let warn = 0
      let open = 0
      for (let i = 0; i < 4000 && w.mode === 'play'; i++) {
        keys.clear()
        if (w.boss.stage === 'warning' || w.boss.stage === 'dive') {
          const safe = w.boss.targetX > 800 ? w.boss.targetX - 300 : w.boss.targetX + 300
          const d = safe - w.hero.x
          if (Math.abs(d) > 20) keys.add(d > 0 ? 'right' : 'left')
        }
        if (w.boss.stage === 'warning') warn += step
        if (w.boss.stage === 'open') open += step
        if (open > 0 && w.boss.stage === 'climb') break
        tick(step)
      }
      return { warn, open }
    }, diff)
  }
  assert.ok(timings.easy.warn > timings.normal.warn && timings.normal.warn > timings.hard.warn)
  assert.ok(timings.easy.open > timings.normal.open && timings.normal.open > timings.hard.open)

  // 4. Campaign win transitions from Sly to Bill.
  const toBill = await p.evaluate(async () => {
    const { world: w, keys, press, tick, step, enterBoss } = testGame
    w.difficulty = 'normal'
    w.mode = 'play'
    enterBoss('sly', false)
    for (let i = 0; i < 16000 && w.mode === 'play'; i++) {
      if (w.loading) {
        await new Promise((r) => setTimeout(r, 10))
        continue
      }
      if (w.boss?.id === 'bill') break
      keys.clear()
      if (w.boss.stage === 'warning' || w.boss.stage === 'dive') {
        const safe = w.boss.targetX > 800 ? w.boss.targetX - 280 : w.boss.targetX + 280
        const d = safe - w.hero.x
        if (Math.abs(d) > 30) keys.add(d > 0 ? 'right' : 'left')
      } else if (w.boss.stage === 'open') {
        const d = w.boss.x - w.hero.x
        if (Math.abs(d) > 25) keys.add(d > 0 ? 'right' : 'left')
        if (Math.abs(d) < 220 && w.hero.on) press('jump')
        if (w.hero.y > w.boss.y - 115) keys.add('jump')
      }
      tick(step)
    }
    return { mode: w.mode, bossId: w.boss?.id, hp: w.hero.hp }
  })
  assert.deepEqual(toBill, { mode: 'play', bossId: 'bill', hp: 3 })
  await p.close()

  // 5. Reduced-motion mode has no screen shake during Sly's fight.
  const rm = await page({ reducedMotion: 'reduce' })
  await rm.click('#battle')
  await rm.click('#max')
  await rm.waitForSelector('main[data-mode="bosses"]')
  await rm.click('[data-boss="sly"]')
  await rm.waitForFunction(() => testGame.world.mode === 'play' && testGame.world.boss?.id === 'sly')
  await freeze(rm)
  const maxShake = await rm.evaluate(() => {
    const { world: w, keys, press, tick, step } = testGame
    let max = 0
    for (let i = 0; i < 12000 && w.mode === 'play' && w.boss.hits < 1; i++) {
      keys.clear()
      if (w.boss.stage === 'warning' || w.boss.stage === 'dive') {
        const safe = w.boss.targetX > 800 ? w.boss.targetX - 280 : w.boss.targetX + 280
        const d = safe - w.hero.x
        if (Math.abs(d) > 30) keys.add(d > 0 ? 'right' : 'left')
      } else if (w.boss.stage === 'open') {
        const d = w.boss.x - w.hero.x
        if (Math.abs(d) > 25) keys.add(d > 0 ? 'right' : 'left')
        if (Math.abs(d) < 220 && w.hero.on) press('jump')
        if (w.hero.y > w.boss.y - 115) keys.add('jump')
      }
      tick(step)
      max = Math.max(max, w.shake)
    }
    return { hits: w.boss.hits, max }
  })
  assert.equal(maxShake.hits, 1)
  assert.equal(maxShake.max, 0, 'Reduced-motion mode must have no screen shake')
  await rm.close()

  console.log('Sly Deck boss fight, difficulty, retry, campaign transition and reduced motion passed')
})
