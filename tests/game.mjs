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
  await snap('office')
  const counts = await p.evaluate(() => {
    const { rooms, world } = testGame
    return rooms.map(({ start, stop }) => world.loot.filter(
      (o) => o.type === 'pizza' && o.x >= start && o.x < stop,
    ).length)
  })
  assert.deepEqual(counts, [32, 32, 32])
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
      for (let i = 0; i < 7200 && w.mode === 'play'; i++) {
        keys.clear()
        if (w.boss.stage === 'open') {
          const d = w.boss.x - w.hero.x
          if (Math.abs(d) > 45) keys.add(d > 0 ? 'right' : 'left')
          if (Math.abs(d) < 310 && w.hero.on) press('jump')
          keys.add('jump')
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
      }
    }, difficulty)
    console.log(difficulty, result)
    assert.equal(result.mode, 'won')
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
