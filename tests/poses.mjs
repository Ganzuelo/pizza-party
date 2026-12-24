import assert from 'node:assert/strict'
import { run } from './browser.mjs'

await run(async (page) => {
  for (const name of ['max', 'anita']) {
    const touch = name === 'anita'
    const p = await page({ level: 'office-nano', hasTouch: touch, viewport: { width: 1280, height: 720 } })
    await p.click('#start')
    await p.click('#' + name)
    await p.waitForSelector('main[data-mode="play"]')
    // Freeze the real-time loop and inspect the actual sprite rendered at each step.
    await p.evaluate(() => {
      window.requestAnimationFrame = () => {}
      testGame.world.muted = true
    })
    await p.waitForTimeout(100)
    const advance = (count) => p.evaluate((n) => {
      const { world, step, tick, render, art } = testGame
      for (let i = 0; i < n; i++) tick(step)
      const ctx = document.querySelector('canvas').getContext('2d')
      const draw = ctx.drawImage
      let frame
      ctx.drawImage = function (image, ...args) {
        for (const key of ['idle', 'bend', 'duck', 'slip', 'panic', 'air', 'flinch', 'recoil']) {
          if (image === art[key]) frame = key
        }
        draw.call(this, image, ...args)
      }
      render()
      ctx.drawImage = draw
      const { clip, x, y, hp, on, ducking } = world.hero
      return { frame, clip, x, y, hp, on, ducking, slices: world.slices }
    }, count)
    const snap = (pose) => p.screenshot({ path: 'test-results/' + name + '-' + pose + '.png' })
    const key = touch ? 's' : 'ArrowDown'
    await p.keyboard.down(key)
    assert.equal((await advance(3)).frame, 'bend')
    const crouch = await advance(22)
    assert.equal(crouch.frame, 'duck')
    assert.equal(crouch.y, 720)
    await snap('duck')
    await p.keyboard.up(key)
    assert.equal((await advance(1)).frame, 'bend')
    assert.equal((await advance(12)).frame, 'idle')
    if (touch) {
      const client = await p.context().newCDPSession(p)
      const { x, y, width, height } = await p.locator('[data-key=duck]').boundingBox()
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchStart', touchPoints: [{ x: x + width / 2, y: y + height / 2 }],
      })
      assert.equal((await advance(22)).frame, 'duck')
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      assert.equal((await advance(15)).ducking, false)
    }
    await p.keyboard.down(key)
    await p.keyboard.down('ArrowRight')
    assert.equal((await advance(30)).x, crouch.x)
    await p.keyboard.down('Space')
    assert.equal((await advance(12)).frame, 'air')
    await p.keyboard.up('Space')
    await p.keyboard.up('ArrowRight')
    assert.equal((await advance(110)).frame, 'duck')
    // The same overhead enemy misses a crouched hero and hits a standing one.
    await p.evaluate(() => {
      const { hero, foes } = testGame.world
      Object.assign(foes[0], { x: hero.x, origin: hero.x, y: hero.y - 125, speed: 0 })
    })
    assert.equal((await advance(5)).hp, 3)
    await p.keyboard.up(key)
    assert.equal((await advance(1)).hp, 2)
    // A side hit drops the current room's pizza, including on the last heart.
    const encounter = (options = {}) => p.evaluate((options) => {
      const { start, world: w } = testGame
      start()
      w.entry.slices = 8
      w.slices = 11
      const enemy = w.foes.find((e) => e.kind === 'manager')
      enemy.speed = 0
      Object.assign(w.hero, { x: enemy.x - 98, immune: 0, ...options })
      w.camera = w.hero.x - 500
    }, options)
    await encounter()
    const hit = await advance(1)
    assert.equal(hit.hp, 2)
    assert.equal(hit.slices, 8)
    assert.equal(hit.frame, 'flinch')
    assert.equal((await advance(17)).frame, 'recoil')
    await snap('recoil')
    assert.equal((await advance(19)).frame, 'flinch')
    await p.evaluate(() => {
      const { world: w } = testGame
      w.slices++
      Object.assign(w.hero, { x: w.foes[0].x, y: testGame.ground, vy: 0 })
    })
    assert.equal((await advance(1)).slices, 9)
    await encounter({ boost: 1 })
    assert.equal((await advance(1)).slices, 11)
    await encounter({ on: false, y: 539, vy: 540 })
    const stomp = await advance(1)
    assert.equal(stomp.clip, 'stomp')
    assert.equal(stomp.slices, 11)
    await encounter({ hp: 1 })
    assert.equal((await advance(1)).slices, 8)
    assert.equal(await p.evaluate(() => testGame.world.mode), 'lost')
    const edge = () => p.evaluate(() => {
      const { start, world, ground } = testGame
      start()
      world.slices = 3
      const left = world.gaps.find(([l]) => l > testGame.rooms[world.level].start)[0]
      Object.assign(world.hero, { x: left + 20, y: ground, vx: 620, immune: 0 })
      world.camera = left - 420
      return left
    })
    const ledge = await edge()
    await advance(6)
    await p.keyboard.down('Space')
    assert.equal((await advance(3)).clip, 'rise')
    await p.keyboard.up('Space')
    await edge()
    assert.equal((await advance(6)).frame, 'slip')
    await snap('slip')
    assert.equal((await advance(12)).frame, 'panic')
    await snap('panic')
    const retry = await advance(36)
    assert.equal(retry.hp, 2)
    assert.equal(retry.slices, 3)
    assert.equal(retry.on, true)
    assert.equal(retry.x, ledge - 235)
    await edge()
    await p.evaluate(() => {
      const { hero } = testGame.world
      Object.assign(hero, { y: 716, vy: 1650, on: false, coyote: 0, hp: 1 })
    })
    assert.equal((await advance(1)).frame, 'slip')
    assert.equal((await advance(11)).frame, 'panic')
    await advance(32)
    assert.equal(await p.evaluate(() => testGame.world.mode), 'lost')
    await p.close()
    console.log(name, 'duck, jump, villain hits, pizza loss, stomp, boost, late jump, fall and retry passed')
  }
})
