import assert from 'node:assert/strict'
import { run } from './browser.mjs'

await run(async (page) => {
  for (const [id, boss, reduced] of [['max', 'sly', false], ['anita', 'bill', false], ['anita', 'sly', true]]) {
    const p = await page({ level: 'office-nano', reducedMotion: reduced ? 'reduce' : 'no-preference' })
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
    await p.keyboard.press('Escape')
    await inMode('paused')
    assert.equal(await p.textContent('#veil .tab'), 'Break request')
    assert.match(await p.getAttribute('#veil .photo img', 'src'), new RegExp(id + '-badge-'))
    await p.click('#again')
    await inMode('play')

    const clear = await p.evaluate(async () => {
      const { doorOpening } = await import('/src/elevator.js')
      const { world, ground, step, tick, clearStep } = testGame
      const exit = world.finishes[world.level]
      testGame.respawn(exit - 500)
      const closed = doorOpening()
      world.hero.x = exit - 260
      const approaching = doorOpening()
      world.hero.x = exit
      tick(step)
      const time = world.t
      const sample = () => ({
        pose: drawnHero('main > canvas'), results: world.clear.open,
        door: doorOpening(), x: world.hero.x,
      })
      const advance = (frames) => {
        for (let i = 0; i < frames; i++) clearStep(0.02)
        return sample()
      }
      const frames = [sample(), advance(24), advance(24), advance(31), advance(20)]
      return { closed, approaching, frames, exit, center: testGame.rooms[world.level].stop - testGame.rooms[world.level].exit.right, elapsed: world.t - time }
    })
    const [first, second, boarding, closing, end] = clear.frames
    assert.equal(clear.closed, 0)
    if (!reduced) assert.ok(clear.approaching > 0 && clear.approaching < 1)
    assert.equal(first.door, 1)
    assert.equal(first.results, false)
    assert.deepEqual(first.pose, { id, frame: 'clearCheer', y: 720 })
    assert.equal(second.results, reduced)
    if (!reduced) {
      assert.deepEqual(second.pose, { id, frame: 'clearSettle', y: 720 })
      assert.ok(boarding.x > clear.exit && boarding.x < clear.center)
      assert.equal(boarding.door, 1)
      assert.equal(closing.x, clear.center)
      assert.ok(closing.door > 0 && closing.door < 1)
      assert.equal(closing.results, false)
    } else {
      assert.equal(second.door, 0)
    }
    assert.equal(end.door, 0)
    assert.equal(end.results, true)
    assert.equal(end.x, clear.center)
    assert.equal(clear.elapsed, 0)

    const heroName = id === 'max' ? 'Max Capacity' : 'Anita Raise'
    assert.equal(await p.textContent('#results .tab'), heroName)
    assert.match(await p.getAttribute('#results .photo img', 'src'), new RegExp(id + '-badge-'))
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
      Object.assign(b, { hits: 2, x: 800, stage: b.id === 'sly' ? 'open' : 'dizzy', age: 0 })
      Object.assign(world.hero, { x: b.x, y: ground - (b.id === 'sly' ? 180 : 255), on: false, vy: 200 })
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
    assert.equal(await p.textContent('#veil .tab'), heroName)
    assert.match(await p.getAttribute('#veil .photo img', 'src'), new RegExp(id + '-badge-'))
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
