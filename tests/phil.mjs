import assert from 'node:assert/strict'
import { fullGame } from '../src/boards.js'
import { run, url } from './browser.mjs'

assert(!fullGame.includes('mailroom'), 'a draft must not change the leaderboard route')
await run(async (page) => {
  const live = await page()
  assert.equal(await live.evaluate(() => testGame.rooms.some((r) => r.draft)), false)
  await live.close()

  for (const reducedMotion of ['no-preference', 'reduce']) {
    const p = await page({ reducedMotion })
    await p.goto(url + '?test&level=mailroom')
    await p.waitForFunction(() => window.testGame?.world.ready)
    await p.click('#start')
    await p.click('[data-difficulty="normal"]')
    await p.click('#max')
    await p.waitForSelector('main[data-mode="play"]')
    const opening = await p.evaluate(() => {
      window.requestAnimationFrame = () => {}
      const { world: w, rooms } = testGame
      w.muted = true
      const room = rooms[w.level]
      const inside = (o) => o.x >= room.start && o.x < room.stop
      return {
        id: room.id,
        slices: w.loot.filter((o) => o.type === 'pizza' && inside(o)).length,
        coffees: w.loot.filter((o) => o.type === 'coffee' && inside(o)).length,
        kinds: [...new Set(w.foes.filter(inside).map((e) => e.kind))].sort(),
      }
    })
    assert.deepEqual(opening, {
      id: 'mailroom', slices: 32, coffees: 1, kinds: ['manager', 'phil', 'scope'],
    })
    // Each scene starts fresh with the hero on open floor in front of the first Phil.
    const phil = await p.evaluate(() => {
      const { world: w, tick, step, start, respawn, press, keys, ground, profiles } = testGame
      const scene = (distance = 600) => {
        start()
        const e = w.foes.find((f) => f.kind === 'phil')
        respawn(e.x - distance)
        w.hero.immune = 0
        return e
      }
      const until = (done, limit = 1200) => {
        for (let i = 0; i < limit; i++) {
          if (done()) return i * step
          tick(step)
        }
        return null
      }
      const out = { windUp: {} }
      for (const difficulty of Object.keys(profiles)) {
        w.difficulty = difficulty
        const e = scene()
        until(() => e.stage === 'windup')
        out.windUp[difficulty] = until(() => e.letter)
      }
      w.difficulty = 'normal'

      let e = scene()
      w.slices = w.entry.slices + 5
      until(() => e.letter)
      until(() => w.hero.hit)
      out.hit = { hp: w.hero.hp, slices: w.slices - w.entry.slices, gone: e.letter === null }

      e = scene()
      keys.add('duck')
      until(() => e.letter)
      until(() => !e.letter)
      out.ducked = w.hero.hp
      keys.clear()

      e = scene()
      until(() => e.letter && e.letter.x - w.hero.x < 170)
      press('jump')
      keys.add('jump')
      until(() => !e.letter)
      keys.clear()
      out.jumped = { hp: w.hero.hp, gone: e.letter === null }

      e = scene()
      until(() => e.letter)
      w.hero.boost = 4
      until(() => !e.letter)
      out.charged = { hp: w.hero.hp, boost: w.hero.boost > 0 }
      e = scene(200)
      w.hero.boost = 4
      keys.add('right')
      until(() => e.dead)
      keys.clear()
      out.chargedPhil = { dead: e.dead, hp: w.hero.hp }

      e = scene()
      until(() => e.stage === 'windup')
      Object.assign(w.hero, { x: e.x, y: e.y - 200, vy: 400, on: false })
      until(() => e.dead)
      w.hero.immune = 99
      until(() => false, 600)
      out.stomped = { dead: e.dead, letter: e.letter, hp: w.hero.hp }

      e = scene()
      until(() => e.letter)
      respawn(w.hero.x)
      out.afterRespawn = e.letter

      e = scene(1000)
      until(() => false, 600)
      out.far = e.stage
      return out
    })
    assert.ok(phil.windUp.easy > phil.windUp.normal && phil.windUp.normal > phil.windUp.hard)
    assert.deepEqual(phil.hit, { hp: 2, slices: 0, gone: true })
    assert.equal(phil.ducked, 2, 'ducking does not dodge a letter')
    assert.deepEqual(phil.jumped, { hp: 3, gone: true })
    assert.deepEqual(phil.charged, { hp: 3, boost: true })
    assert.deepEqual(phil.chargedPhil, { dead: true, hp: 3 })
    assert.deepEqual(phil.stomped, { dead: true, letter: null, hp: 3 })
    assert.equal(phil.afterRespawn, null)
    assert.equal(phil.far, 'idle')

    // Look at every section, catching each Phil with a letter in the air.
    const phils = await p.evaluate(() => testGame.world.foes.filter((e) => e.kind === 'phil').length)
    assert.equal(phils, 6)
    for (const pose of ['windup', 'throw', 'stomp']) {
      for (let i = 0; i < (pose === 'throw' ? phils : 1); i++) {
        await p.evaluate(({ pose, i }) => {
          const { world: w, tick, step, start, respawn, render } = testGame
          start()
          const e = w.foes.filter((f) => f.kind === 'phil')[i]
          // Stand clear of the pit in front of the fourth Phil.
          const pit = w.gaps.find(([l, r]) => e.x - 640 > l && e.x - 640 < r)
          respawn(pit ? pit[1] + 60 : e.x - 640)
          w.hero.immune = 99
          for (let n = 0; n < 1200 && e.stage !== (pose === 'stomp' ? 'windup' : pose); n++) tick(step)
          if (pose === 'stomp') {
            Object.assign(w.hero, { x: e.x, y: e.y - 200, vy: 400, on: false })
            for (let n = 0; n < 40; n++) tick(step)
          } else for (let n = 0; n < 18; n++) tick(step)
          w.hero.immune = 0
          render()
        }, { pose, i })
        await p.screenshot({ path: 'test-results/phil-' + reducedMotion + '-' + pose + i + '.png' })
      }
    }
    if (reducedMotion === 'reduce') {
      await p.close()
      continue
    }
    for (const difficulty of ['hard', 'normal', 'easy']) {
      const result = await p.evaluate((difficulty) => {
        const { world: w, rooms, solveLevel, solverGoals, start } = testGame
        w.difficulty = difficulty
        start()
        const room = rooms[w.level]
        const inside = solverGoals().flatMap((g, i) => (g.x > room.start && g.x < room.stop ? [i] : []))
        const { report } = solveLevel({ from: inside[0], to: inside.at(-1), limit: 1600 })
        return { report, expected: inside.length - 1 }
      }, difficulty)
      console.log(difficulty, result.report.map((r) => r.t))
      assert.equal(result.report.length, result.expected)
      assert.ok(result.report.every((r) => !r.failed), JSON.stringify(result.report.at(-1)))
    }
    await p.close()
  }
  console.log('Phil and the draft mailroom level passed')
})
