import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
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
      for (const stage of ['windup', 'charge', 'skid', 'turn']) {
        Object.assign(w.boss, { stage, age: 0.1 })
        Object.assign(w.hero, { x: w.boss.x - 62, y: ground - 317, vy: 400, on: false })
        tick(step)
        hits.push(w.boss.hits)
      }
      startBattle('ray')
      return hits
    })
    assert.deepEqual(blocked, [0, 0, 0, 0])
    // Exercise the actual head heights on both poses, including the static reduced-motion pose.
    for (const [age, height] of [
      [0.15, 292],
      [0.55, phone ? 292 : 357],
    ]) {
      const hit = await p.evaluate(
        ([age, height]) => {
          const { world: w, tick, step, ground, startBattle, render } = testGame
          Object.assign(w.boss, { stage: 'cool', age })
          Object.assign(w.hero, { x: w.boss.x - 40, y: ground - height - 1, vy: 400, on: false })
          render()
          tick(step)
          const stage = w.boss.stage
          startBattle('ray')
          return stage
        },
        [age, height],
      )
      assert.equal(hit, 'hit')
    }
    const play = (idle) =>
      p.evaluate((idle) => {
        const { world: w, keys, press, tick, step, render } = testGame
        const stages = new Set()
        const attacks = []
        let previous
        const random = Math.random
        for (let i = 0; i < 10000 && w.mode === 'play'; i++) {
          const b = w.boss,
            h = w.hero
          if (b.stage !== previous) {
            if (b.stage === 'windup') attacks.push([])
            if (b.stage === 'charge') attacks.at(-1).push(b.dir)
            previous = b.stage
          }
          if (!stages.has(b.stage)) {
            stages.add(b.stage)
            render()
          }
          if (!idle && w.difficulty === 'normal') {
            const frame = b.stage === 'cool' ? (b.age < 0.42 ? 'exhale' : 'inhale') : b.stage
            if (
              ['inhale', 'exhale', 'hit', 'defeat'].includes(frame) &&
              b.age > (frame === 'defeat' ? 1.5 : frame === 'hit' ? 0.68 : 0.12)
            ) {
              window.rayFrames ??= {}
              if (!window.rayFrames[frame]) {
                render()
                window.rayFrames[frame] = document.querySelector('canvas').toDataURL()
              }
            }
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
          // Force short, long, short attacks without changing the fight state.
          if (b.stage === 'ready') Math.random = () => (b.hits === 1 ? 0.75 : 0.25)
          try {
            tick(step)
          } finally {
            Math.random = random
          }
        }
        return [w.mode, w.hero.hp, w.boss.hits, [...stages], attacks]
      }, idle)
    const loss = await play(true)
    assert.deepEqual(loss.slice(0, 3), ['lost', 0, 0])
    assert(loss[3].includes('cool'))
    await p.click('#again')
    const win = await play(false)
    assert.deepEqual(win.slice(0, 3), ['won', 3, 3])
    assert.deepEqual(win[4], [
      [-1, 1],
      [-1, 1, -1, 1],
      [-1, 1],
    ])
    assert.equal(await p.textContent('#title'), 'Deploy Cancelled')
    assert.equal(await p.textContent('#line'), 'Ray’s down. The servers are up. Enjoy your weekend.')
    if (difficulty === 'normal') {
      const frames = await p.evaluate(() => window.rayFrames)
      for (const name of ['inhale', 'exhale', 'hit', 'defeat']) {
        assert.ok(frames[name])
        await writeFile(
          'test-results/ray-' + name + '.png',
          Buffer.from(frames[name].split(',')[1], 'base64'),
        )
      }
    }
    await p.close()
  }
})
