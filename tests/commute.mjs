import assert from 'node:assert/strict'
import { run } from './browser.mjs'

await run(async (page) => {
  const open = async (id, options = {}) => {
    const p = await page(options)
    await p.click('#start')
    await p.click('#' + id)
    await p.waitForSelector('main[data-mode="play"]')
    await p.evaluate(() => {
      window.requestAnimationFrame = () => {}
      testGame.world.muted = true
    })
    await p.waitForTimeout(100)
    return p
  }
  const snap = async (p, name) => {
    await p.evaluate(() => testGame.render())
    await p.screenshot({ path: 'test-results/commute-' + name + '.png' })
  }

  const boardBus = (p, hold) => p.evaluate((hold) => {
    const { world: w, tick, step, start, ground, respawn, keys, press } = testGame
    start()
    const zone = w.traffic.find((z) => z.lanes[0] === 'bus')
    respawn(zone.from - 20)
    const h = w.hero
    h.immune = 0
    keys.add('right')
    let jumpAt = Infinity
    let run = 0
    let landed = false
    let dismounted = false
    let otherTraffic = false
    let rideTicks = 0
    let rideOffset = 0
    let carried = false
    for (let i = 0; i < 720; i++) {
      const bus = w.cars.find((car) => car.kind === 'bus')
      if (jumpAt === Infinity && bus?.wait <= 0 && bus.roof.x - h.x <= 520) {
        jumpAt = i
        press('jump')
        keys.add('jump')
      }
      if (i === jumpAt + hold) keys.delete('jump')
      tick(step)
      if (bus && h.support === bus.roof) {
        landed = true
        run += h.vx * step
        otherTraffic ||= w.cars.some((car) => car !== bus)
        rideTicks++
        if (rideTicks === 1) keys.delete('right')
        if (rideTicks === 24) rideOffset = h.x - bus.roof.x
        if (rideTicks === 40) {
          carried = h.vx === 0 && Math.abs(h.x - bus.roof.x - rideOffset) < 0.01
          keys.add('right')
        }
      }
      if (landed && h.on && h.y === ground) dismounted = true
      if (dismounted || h.hp < 3) break
    }
    keys.clear()
    return { landed, run, carried, dismounted, otherTraffic, hp: h.hp }
  }, hold)

  const starts = {}
  for (const id of ['max', 'anita']) {
    const p = await open(id)
    starts[id] = await p.evaluate(() => ({
      level: testGame.rooms[testGame.world.level].id,
      start: Object.values(testGame.art).map((i) => i.src ?? '').filter((s) => s.includes('commuteStart')),
      layout: JSON.stringify([testGame.world.gaps, testGame.world.traffic.map(({ from, to, lanes }) => [from, to, lanes]),
        testGame.world.loot.map(({ x, y, type }) => [x, y, type])]),
    }))
    assert.equal(starts[id].level, 'commute-nano')
    assert.equal(starts[id].start.length, 1)
    assert.ok(starts[id].start[0].includes('commuteStart-nano'))
    await snap(p, 'start-' + id)

    const crossed = await boardBus(p, 80)
    assert.ok(crossed.landed && crossed.dismounted && crossed.run > 400, id + ' runs across the bus roof')
    assert.equal(crossed.carried, true, id + ' rides while standing still')
    assert.equal(crossed.hp, 3)
    assert.equal(crossed.otherTraffic, false)

    const tapped = await boardBus(p, 6)
    assert.equal(tapped.landed, false, 'the school bus takes a held jump')

    // Changing heroes from the menu keeps the shared opening scenery.
    const other = id === 'max' ? 'anita' : 'max'
    await p.evaluate(() => testGame.home())
    await p.click('#start')
    await p.click('#' + other)
    await p.evaluate(() => testGame.stepCast(1))
    await p.waitForSelector('main[data-mode="play"]')
    const swapped = await p.evaluate(() =>
      Object.values(testGame.art).map((i) => i.src ?? '').filter((s) => s.includes('commuteStart')))
    assert.equal(swapped.length, 1)
    assert.ok(swapped[0].includes('commuteStart-nano'))
    await p.close()

    // The classic street, now a draft, opens on each hero's own scene.
    const classic = await open(id, { level: 'commute' })
    assert.ok(await classic.evaluate((id) =>
      Object.values(testGame.art).some((i) => i.src?.includes('commuteStart-' + id)), id))
    await classic.close()
  }
  assert.equal(starts.max.layout, starts.anita.layout)

  for (const reduced of [false, true]) {
    const p = await open('max', { reducedMotion: reduced ? 'reduce' : 'no-preference' })
    // Stand still in each kind of traffic and watch one car from horn to exit.
    for (const lane of ['left', 'right']) {
      const drive = await p.evaluate((lane) => {
        const { world: w, tick, step, start, respawn } = testGame
        start()
        const zone = w.traffic.find((z) => z.lanes.includes(lane))
        respawn(zone.from + 100)
        w.traffic = [{ ...zone, lanes: [lane] }]
        w.hero.immune = 1e9
        let entered = null, honked = null, last = null, car = null
        for (let i = 0; i < 120 * 6; i++) {
          tick(step)
          car ??= w.cars[0]
          if (!car) continue
          honked ??= w.t
          if (car.wait <= 0) entered ??= { t: w.t, x: car.x - w.camera }
          if (entered && !w.cars.includes(car)) break
          last = car.x - w.camera
        }
        return { warning: entered.t - honked, from: entered.x, to: last, dir: car.dir, hp: w.hero.hp }
      }, lane)
      assert.ok(drive.warning > 0.6, 'horn before the car')
      const [first, final] = lane === 'left' ? [drive.from, drive.to] : [drive.to, drive.from]
      assert.ok(first > 1600 + 190 && final < -190, 'crosses the whole screen')
      assert.equal(drive.hp, 3)
    }

    // A single car, set up by hand. Bumpers hurt. Roofs hold the hero without a boop.
    const meet = (options) => p.evaluate(async (options) => {
      const { roofFor } = await import('/src/traffic.js')
      const { world: w, tick, step, start, ground, keys, press } = testGame
      start()
      w.traffic = []
      w.entry.slices = 4
      w.slices = 10
      Object.assign(w.hero, { x: 700, y: ground, ...options.hero })
      w.cars = [{ dir: -1, x: 700, speed: 0, kind: 0, wait: 0, hit: null, ...options.car }]
      w.cars[0].roof = roofFor(w.cars[0])
      const car = w.cars[0]
      if (options.jumpAt) keys.add('right')
      let top = 0, rode = 0
      for (let i = 0; i < (options.steps ?? 60); i++) {
        if (options.jumpAt && w.hero.on && Math.abs(w.cars[0]?.x - w.hero.x) < options.jumpAt) {
          press('jump')
          keys.add('jump')
        }
        tick(step)
        top = Math.min(top, w.hero.vy)
        if (w.hero.support === car.roof) rode++
      }
      keys.clear()
      return { hp: w.hero.hp, slices: w.slices, stomps: w.stomps, vy: top, hit: car.hit, rode, x: w.hero.x, y: w.hero.y, carX: car.x }
    }, options)
    const roof = await meet({ hero: { y: 400, vy: 300, on: false } })
    assert.deepEqual([roof.hp, roof.slices, roof.stomps, roof.hit], [3, 10, 0, null])
    assert.ok(roof.rode > 20 && roof.vy > -600, 'stands on the roof without a stomp bounce')
    assert.ok(roof.y < 720 - 200)
    // Standing still rides along. Running crosses hood, roof and trunk, then drops to the road.
    for (const [dir, speed] of [[-1, 720], [1, 1400]]) {
      const ride = await meet({ hero: { x: 1500, y: 400, vy: 300, on: false }, car: { dir, speed, x: 1500 - dir * speed * 0.15 }, steps: 60 })
      assert.ok(ride.hp === 3 && ride.rode > 20 && Math.abs(ride.x - ride.carX) < 60, 'rides ' + dir)
    }
    const across = await meet({ hero: { x: 1500, y: 400, vy: 300, on: false }, car: { x: 1600, speed: 300 }, jumpAt: 0.001, steps: 115 })
    assert.ok(across.hp === 3 && across.rode > 5 && across.y === 720 && across.x > across.carX, 'runs across')
    const side = await meet({ car: { x: 1100, speed: 720 } })
    assert.deepEqual([side.hp, side.slices], [2, 4])
    // A running jump clears a car from either direction.
    const front = await meet({ car: { x: 1700, speed: 720 }, jumpAt: 520, steps: 150 })
    assert.ok(front.hp === 3 && front.slices >= 10, 'front')
    const rear = await meet({ hero: { vx: 620 }, car: { dir: 1, x: 100, speed: 1400 }, jumpAt: 440, steps: 150 })
    assert.ok(rear.hp === 3 && rear.slices >= 10, 'rear')
    const boost = await meet({ hero: { boost: 2 }, steps: 1 })
    assert.equal(boost.hp, 3)
    assert.ok(boost.hit !== null)
    // Nothing moves the bus: not an espresso, not a landing, and it can't hurt an espresso run.
    for (const hero of [{ boost: 0.3 }, { boost: 2, y: 340, vy: 300, on: false }, { y: 340, vy: 300, on: false }]) {
      const held = await meet({ hero, car: { kind: 'bus', x: 900 }, steps: 90 })
      assert.deepEqual([held.hp, held.slices >= 10, held.hit, held.stomps], [3, true, null, 0])
    }
    // The street stays locked to the road, so manholes never slide across the asphalt.
    const slip = await p.evaluate(async () => {
      const { panelX } = await import('/src/panels.js')
      const room = testGame.rooms[0]
      return [0, 1234, 6400].map((x) => panelX(room, room.start + x) + x)
    })
    assert.deepEqual(slip, [0, 0, 0])
    // The last scene has no traffic: nothing new sets off, and what is left drives away.
    const calm = await p.evaluate(async () => {
      const { lastScene } = await import('/src/panels.js')
      const { world: w, tick, step, start, respawn, rooms, keys } = testGame
      start()
      const end = lastScene(rooms[0])
      respawn(end - 1000)
      w.hero.immune = 1e9
      w.gaps = []
      keys.add('right')
      let before = 0, honks = 0, late = 0, at = Infinity
      const seen = new Set()
      for (let i = 0; i < 120 * 8 && w.mode === 'play'; i++) {
        tick(step)
        if (w.hero.x >= end) {
          at = Math.min(at, w.t)
          keys.clear()
          honks += w.cars.filter((car) => car.wait > 0).length
          if (w.t > at + 3.5) late += w.cars.length
        } else for (const car of w.cars) if (!seen.has(car)) { seen.add(car); before++ }
      }
      keys.clear()
      return { before, honks, late, arrived: at < Infinity }
    })
    assert.ok(calm.arrived && calm.before > 0)
    assert.deepEqual([calm.honks, calm.late], [0, 0])

    // The manhole costs a heart, keeps the pizza and clears the road for the retry.
    const fall = await p.evaluate(() => {
      const { world: w, tick, step, start, respawn } = testGame
      start()
      const [l, r] = w.gaps[0]
      respawn(l - 300)
      w.passed = 1
      w.traffic = []
      w.loot = []
      w.slices = 5
      Object.assign(w.hero, { x: (l + r) / 2 })
      for (let i = 0; i < 30; i++) tick(step)
      return { pit: !!w.hero.pit, x: w.hero.x, l, r }
    })
    assert.ok(fall.pit && fall.x > fall.l && fall.x < fall.r)
    if (!reduced) await snap(p, 'manhole')
    const retry = await p.evaluate(() => {
      const { world: w, tick, step } = testGame
      for (let i = 0; i < 70; i++) tick(step)
      return { hp: w.hero.hp, slices: w.slices, on: w.hero.on, cars: w.cars.length, sign: w.pitSign?.lines.join(' ') }
    })
    assert.deepEqual(retry, { hp: 2, slices: 5, on: true, cars: 0, sign: 'BUDGET CUTS' })

    // The big foreground car is only scenery, and stays home for reduced motion.
    const near = await p.evaluate(() => {
      const { world: w, tick, step, start } = testGame
      const play = (cars) => {
        start()
        if (!cars) w.foreground = []
        w.hero.x = 340
        const xs = []
        for (let i = 0; i < 48; i++) {
          tick(step)
          if (cars && w.foreground[0].x !== null) xs.push(w.foreground[0].x)
        }
        return { xs, hero: JSON.stringify([w.hero.x, w.hero.y, w.hero.hp, w.slices]) }
      }
      const without = play(false)
      const shown = play(true)
      return { seen: shown.xs.length, same: shown.hero === without.hero }
    })
    assert.equal(near.seen > 0, !reduced)
    assert.equal(near.same, true)
    if (!reduced) await snap(p, 'foreground')

    // Pictures of traffic both ways and the walk into HQ.
    const shots = await p.evaluate(() => {
      const { world: w, start, respawn, rooms } = testGame
      start()
      respawn(rooms[0].start + 3900)
      w.traffic = []
      w.cars = [
        { dir: 1, x: w.camera + 330, speed: 0, kind: 1, wait: 0, hit: null },
        { dir: -1, x: w.camera + 1150, speed: 0, kind: 0, wait: 0, hit: null },
      ]
      w.hero.immune = 0
      return w.camera
    })
    assert.ok(shots > 0)
    await snap(p, 'both-ways' + (reduced ? '-reduced' : ''))
    await p.evaluate(() => {
      const w = testGame.world
      w.cars = [{ dir: 1, x: w.camera - 247, speed: 0, kind: 1, wait: 0.4, hit: null }]
    })
    await snap(p, 'horn' + (reduced ? '-reduced' : ''))
    for (const [frames, name] of [[0, 'arrive'], [52, 'enter'], [56, 'done']]) {
      const x = await p.evaluate(([frames, name]) => {
        const { world: w, tick, step, clearStep, respawn } = testGame
        if (name === 'arrive') {
          respawn(w.finishes[0] - 5)
          w.camera = testGame.rooms[0].stop - 1600
          w.hero.x = w.finishes[0]
          tick(step)
        }
        for (let i = 0; i < frames; i++) clearStep(0.02)
        return { mode: w.mode, right: testGame.rooms[0].stop - w.hero.x }
      }, [frames, name])
      assert.equal(x.mode, 'clear')
      if (name === 'done') assert.equal(x.right, 544)
      await snap(p, name + (reduced ? '-reduced' : ''))
    }
    await p.close()
  }
  console.log('Hero starts, car traffic, school bus boarding and riding, espresso, manholes and the HQ entrance passed')

  await Promise.all(['hard', 'normal', 'easy'].map(async (difficulty) => {
    const p = await open('max')
    const report = await p.evaluate((difficulty) => {
      const { world: w, solveLevel, solverGoals } = testGame
      w.difficulty = difficulty
      const to = solverGoals().findIndex((g) => !g.flag)
      return solveLevel({ to, limit: 1600 }).report
    }, difficulty)
    assert.ok(report.every((r) => !r.failed), difficulty + JSON.stringify(report))
    console.log(difficulty, 'finished in', report.at(-1).t, 's')
    await p.close()
  }))
})
