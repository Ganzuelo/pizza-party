import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { run } from './browser.mjs'
await run(async (page) => {
  const p = await page()
  const snap = (name) => p.screenshot({ path: 'test-results/' + name + '.png' })
  await snap('title')
  await p.click('#how')
  assert.equal(await p.isVisible('#help .keys'), true)
  await snap('how-to-play')
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.evaluate(() => testGame.world.mode), 'ready')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#help', { state: 'hidden' })
  await p.click('#start')
  await p.click('[data-difficulty="normal"]')
  await snap('roster')
  await p.click('#max')
  await p.waitForSelector('main[data-mode="play"]')
  await p.waitForTimeout(200)
  await snap('commute')
  const counts = await p.evaluate(() => {
    const { rooms, world } = testGame
    return rooms.map(({ start, stop }) => world.loot.filter(
      (o) => o.type === 'pizza' && o.x >= start && o.x < stop,
    ).length)
  })
  assert.deepEqual(counts, [32, 23, 32, 32, 32])
  await p.evaluate(() => {
    window.requestAnimationFrame = () => {}
  })
  await p.waitForTimeout(100)
  for (const difficulty of ['hard', 'normal', 'easy']) {
    const result = await p.evaluate(async (difficulty) => {
      const {
        world: w,
        keys,
        step,
        rooms,
        solveLevel,
        replay,
        solverGoals,
        tick,
        press,
      } = window.testGame
      w.muted = true
      w.difficulty = difficulty
      const plan = solveLevel({ limit: 1600 })
      const last = plan.report.at(-1)
      if (last.failed) return last
      replay(plan.path)
      const goals = solverGoals().length
      let sawSly = false
      let sawBill = false
      for (let i = 0; i < 24000 && w.mode === 'play'; i++) {
        if (w.loading) {
          await new Promise((r) => setTimeout(r, 10))
          continue
        }
        keys.clear()
        if (w.boss?.id === 'sly') {
          sawSly = true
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
        } else if (w.boss?.id === 'bill') {
          sawBill = true
          const b = w.boss
          if (b.stage === 'dizzy') {
            const d = b.x - w.hero.x
            if (Math.abs(d) > 25) keys.add(d > 0 ? 'right' : 'left')
            if (Math.abs(d) < 220 && w.hero.on) press('jump')
            if (w.hero.y > testGame.ground - 265) keys.add('jump')
          } else if (b.stage === 'torpedo') {
            const approaching = (b.x - w.hero.x) * b.dir < 0
            if (approaching && Math.abs(b.x - w.hero.x) < 320) {
              if (w.hero.on) press('jump')
              keys.add('jump')
            }
            if (!w.hero.on) keys.add('jump')
          } else if (b.stage === 'roll' || b.stage === 'windup') {
            const safe = b.x > 800 ? 320 : 1280
            const d = safe - w.hero.x
            if (Math.abs(d) > 35) keys.add(d > 0 ? 'right' : 'left')
            if (Math.abs(b.x - w.hero.x) < 210 && w.hero.on) press('jump')
            if (!w.hero.on) keys.add('jump')
          }
        }
        tick(step)
      }
      return {
        goals,
        reached: plan.report.length,
        mode: w.mode,
        time: w.t,
        slices: w.slices,
        rooms: rooms.length,
        sawSly,
        sawBill,
      }
    }, difficulty)
    console.log(difficulty, result)
    assert.equal(result.mode, 'won')
    assert.equal(result.sawSly, true)
    assert.equal(result.sawBill, true)
    assert.equal(await p.textContent('#title'), 'Quarter Ended')
    assert.ok(result.time < 120)
    assert.equal(result.goals, result.reached)
  }
  await p.close()
  const offline = await page(
    { offline: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    pathToFileURL(resolve('dist/Pizza-Party.html')).href,
  )
  await offline.tap('#how')
  assert.equal(await offline.isVisible('#help .touch'), true)
  await offline.tap('#helpClose')
  await offline.tap('#start')
  await offline.waitForSelector('#anita')
  await offline.screenshot({ path: 'test-results/portrait.png' })
  await offline.tap('#anita')
  await offline.waitForSelector('main[data-mode="play"]')
  await offline.tap('#pause')
  await offline.waitForSelector('#again')
  await offline.tap('#home')
  await offline.waitForSelector('#start')
  await offline.tap('#start')
  await offline.tap('#max')
  await offline.waitForSelector('main[data-mode="play"]')
  console.log('Offline How to Play and campaign launched')
})
