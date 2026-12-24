import assert from 'node:assert/strict'
import { run } from './browser.mjs'
import { fullGame, routes } from '../src/boards.js'

assert(!fullGame.split('-').includes('ray'))
assert(routes.includes('boss-ray'))

await run(async (page) => {
  for (const [hero, difficulty] of [
    ['max', 'normal'],
    ['anita', 'hard'],
    ['max', 'easy'],
  ]) {
    const phone = difficulty === 'hard'
    const p = await page(phone ? { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' } : {})
    await p.click('#battle')
    await p.click('[data-difficulty="' + difficulty + '"]')
    await p.click('#' + hero)
    await p.waitForSelector('[data-boss="ray"]')
    assert(
      await p.locator('#bossList .card').evaluateAll((cards) =>
        cards.every((card) => {
          const box = card.getBoundingClientRect()
          return box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight
        }),
      ),
    )
    await p.screenshot({ path: 'test-results/ray-menu-' + difficulty + '.png' })
    await p.evaluate(() => {
      window.requestAnimationFrame = () => {}
      testGame.world.muted = true
    })
    await p.click('[data-boss="ray"]')
    await p.waitForFunction(() => testGame.world.boss?.id === 'ray')
    await p.evaluate(() => {
      const { tick, step, render } = testGame
      for (let i = 0; i < Math.round(1.8 / step); i++) tick(step)
      render()
    })
    await p.screenshot({ path: 'test-results/ray-snort-' + difficulty + '.png' })
    // Identical landings must be rejected throughout the enraged sequence.
    const blocked = await p.evaluate(() => {
      const { world: w, tick, step, ground, startBattle } = testGame
      const hits = []
      for (const stage of ['windup', 'charge', 'skid']) {
        Object.assign(w.boss, { stage, age: 0.1 })
        Object.assign(w.hero, { x: w.boss.x - 62, y: ground - 317, vy: 400, on: false })
        tick(step)
        hits.push(w.boss.hits)
      }
      startBattle('ray')
      return hits
    })
    assert.deepEqual(blocked, [0, 0, 0])
    await p.evaluate(() => {
      const { world, tick, step, render } = testGame
      for (let i = 0; i < 720 && world.boss.stage !== 'cool'; i++) tick(step)
      render()
    })
    await p.screenshot({ path: 'test-results/ray-cool-' + difficulty + '.png' })
    const play = (idle) =>
      p.evaluate((idle) => {
        const { world: w, keys, press, tick, step, render } = testGame
        const stages = new Set()
        for (let i = 0; i < 10000 && w.mode === 'play'; i++) {
          const b = w.boss,
            h = w.hero
          if (!stages.has(b.stage)) {
            stages.add(b.stage)
            render()
          }
          keys.clear()
          if (!idle) {
            if (
              b.stage === 'charge' &&
              (h.x - b.x) * b.dir > 0 &&
              Math.abs(h.x - b.x) < [400, 460, 520][b.hits] &&
              h.on
            )
              press('jump')
            if (b.stage === 'hit' || b.stage === 'ready' || b.stage === 'windup') {
              if (Math.abs(h.x - 800) > 28) keys.add(h.x < 800 ? 'right' : 'left')
            }
            if (b.stage === 'cool') {
              const dx = b.x + b.dir * 62 - h.x
              if (Math.abs(dx) > 24) keys.add(dx > 0 ? 'right' : 'left')
              if (Math.abs(dx) < 200 && h.on) press('jump')
            }
            if (!h.on || h.buffer) keys.add('jump')
          }
          tick(step)
        }
        return [w.mode, w.hero.hp, w.boss.hits, [...stages]]
      }, idle)
    const loss = await play(true)
    assert.deepEqual(loss.slice(0, 3), ['lost', 0, 0])
    assert(loss[3].includes('cool'))
    await p.click('#again')
    const win = await play(false)
    assert.deepEqual(win.slice(0, 3), ['won', 3, 3])
    assert.equal(await p.textContent('#title'), 'Deploy Cancelled')
    await p.close()
  }
})
