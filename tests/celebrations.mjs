import assert from 'node:assert/strict'
import { run } from './browser.mjs'

await run(async (page) => {
  for (const [id, boss, reduced] of [['max', 'sly', false], ['anita', 'bill', false], ['anita', 'sly', true]]) {
    const p = await page({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
    const inMode = (mode) => p.waitForSelector(`main[data-mode="${mode}"]`)
    const other = id === 'max' ? 'anita' : 'max'
    await p.evaluate(() => {
      window.requestAnimationFrame = () => {}
      testGame.world.muted = true
      window.drawnHero = (canvas) => {
        const g = document.querySelector(canvas).getContext('2d')
        const drawImage = g.drawImage
        let pose
        g.drawImage = function (image, ...args) {
          const match = /\/(max|anita)-(stare|clearCheer|clearSettle|bossCheer|bossLeap)-/.exec(image.src)
          if (match) pose = { id: match[1], frame: match[2], y: this.getTransform().f + args[1] + args[3] }
          drawImage.call(this, image, ...args)
        }
        try {
          testGame.render()
          return pose
        } finally {
          g.drawImage = drawImage
        }
      }
    })

    await p.click('#start')
    await inMode('select')
    const picked = await p.evaluate(({ id, other }) => {
      const { world, stepCast } = testGame
      world.anim = 0
      const portraits = () => [id, other].map((hero) => drawnHero('#' + hero + ' canvas'))
      const before = portraits()
      const launch = world.pending
      let starts = 0
      world.pending = () => { starts++; launch() }
      document.getElementById(id).click()
      document.getElementById(id).click()
      document.getElementById(other).click()
      const first = portraits()
      stepCast(0.45)
      const second = portraits()
      const mode = world.mode
      stepCast(0.35)
      stepCast(1)
      return { before, first, second, mode, starts }
    }, { id, other })
    assert.deepEqual(picked.before.map(({ frame }) => frame), ['stare', 'stare'])
    assert.deepEqual(picked.first, [{ id, frame: 'clearCheer', y: 522 }, { id: other, frame: 'stare', y: 522 }])
    assert.deepEqual(picked.second[0], { id, frame: reduced ? 'clearCheer' : 'clearSettle', y: 522 })
    assert.equal(picked.mode, 'select')
    assert.equal(picked.starts, 1)
    await inMode('play')

    const clear = await p.evaluate(() => {
      const { world, ground, step, tick, clearStep } = testGame
      Object.assign(world.hero, { x: world.finishes[0], y: ground, vx: 0, vy: 0 })
      tick(step)
      const sample = () => ({ ...drawnHero('main > canvas'), results: world.clear.open })
      const first = sample()
      for (let i = 0; i < 24; i++) clearStep(0.02)
      const second = sample()
      for (let i = 0; i < 24; i++) clearStep(0.02)
      return [first, second, sample()]
    })
    assert.equal(clear[0].results, false)
    assert.equal(clear[0].frame, 'clearCheer')
    assert.equal(clear[1].frame, reduced ? 'clearCheer' : 'clearSettle')
    assert.equal(clear[1].results, reduced)
    assert.equal(clear[2].results, true)
    assert.ok(clear.every((pose) => pose.id === id && pose.y === 720))

    await p.click('#clearHome')
    await inMode('ready')
    await p.click('#battle')
    await inMode('select')
    await p.click('#' + id)
    await p.evaluate(() => testGame.stepCast(1))
    await inMode('bosses')
    await p.click(`[data-boss="${boss}"]`)
    await inMode('play')
    const victory = await p.evaluate(() => {
      const { world, ground, step, tick } = testGame
      // Set up the last hit and let the real boss logic resolve it.
      const b = world.boss
      Object.assign(b, { hits: 2, x: 800, stage: b.id === 'sly' ? 'open' : 'throw', age: b.id === 'sly' ? 0 : 0.49 })
      if (b.id === 'sly') Object.assign(world.hero, { x: b.x, y: ground - 180, on: false, vy: 200 })
      tick(step)
      const hits = b.hits
      const time = world.t
      const poses = new Map()
      for (let i = 0; i < 240 && world.mode === 'play'; i++) {
        tick(step)
        world.shake = 0
        const pose = drawnHero('main > canvas')
        if (pose && !poses.has(pose.frame)) poses.set(pose.frame, [])
        if (pose) poses.get(pose.frame).push(pose.y)
      }
      return { hits, mode: world.mode, time, finalTime: world.t, poses: Object.fromEntries(poses) }
    })
    assert.equal(victory.hits, 3)
    assert.equal(victory.mode, 'won')
    assert.equal(victory.time, victory.finalTime)
    const expected = ['bossCheer']
    if (!reduced) {
      expected.push('bossLeap')
      if (id === 'anita') expected.push('clearSettle')
    }
    assert.deepEqual(Object.keys(victory.poses), expected)
    assert.ok(victory.poses.bossCheer.every((y) => y === 720))
    if (!reduced) {
      const jump = victory.poses.bossLeap
      assert.ok(Math.min(...jump) < 680)
      assert.ok(jump[0] > 710 && jump.at(-1) > 710)
      if (id === 'anita') assert.ok(victory.poses.clearSettle.every((y) => y === 720))
    }
    await p.close()
  }
  console.log('Hero selection, level clear, both boss wins and reduced-motion celebrations passed')
})
