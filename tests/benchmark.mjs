import { run } from './browser.mjs'
import assert from 'node:assert/strict'
await run(async (page) => {
  const p = await page({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  const requests = async () =>
    p.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .filter((r) => r.name.endsWith('.webp'))
        .map((r) => r.name.split('/').at(-1)),
    )
  const menu = await requests()
  assert.equal(menu.length, 1)
  await p.tap('#start')
  await p.tap('#anita')
  await p.waitForSelector('[data-mode=play]')
  assert(!(await requests()).some((name) => name.startsWith('suite-')))
  const ids = await p.evaluate(async () => {
    const { world, rooms } = window.testGame
    window.testState = world
    world.muted = true
    return rooms.map((r) => r.id)
  })

  for (const [i, id] of [...ids, 'boss'].entries()) {
    await p.waitForFunction(
      ([index, count]) => {
        const w = window.testState
        return (
          !w.loading && w.mode === 'play' && !w.wipe && (index === count ? !!w.boss : w.level === index)
        )
      },
      [i, ids.length],
    )
    if (id === 'kitchen') {
      await p.evaluate(() => {
        const { world: w, rooms } = window.testGame
        const { respawn } = window.testGame
        respawn(rooms[w.level].start + 2850)
      })
    }
    await p.screenshot({ path: 'test-results/' + id + '-mobile.png' })
    const stats = await p.evaluate(async () => {
      const { world: w } = window.testGame
      const steps = []
      let previous = await new Promise(requestAnimationFrame)
      for (let n = 0; n < 65; n++) {
        const now = await new Promise(requestAnimationFrame)
        if (n >= 5) steps.push(now - previous)
        previous = now
      }
      steps.sort((a, b) => a - b)
      return { median: steps[29].toFixed(1), p95: steps[56].toFixed(1), mode: w.mode }
    })
    console.log(id, stats)
    assert.equal(stats.mode, 'play')

    if (i === ids.length) break
    await p.evaluate(async () => {
      const { world: w } = window.testGame
      const { respawn } = window.testGame
      respawn(w.finishes[w.level])
    })
    await p.waitForFunction(() => window.testState.clear?.done && window.testState.clear.age > 1.35)
    await p.tap('#next')
  }
  await p.tap('#pause')
  await p.tap('#reset')
  await p.waitForSelector('[data-mode=play]')
  await p.waitForFunction(
    () => !window.testState.boss && window.testState.level === 0 && !window.testState.loading,
  )
  console.log(
    'All room transitions and boss restart passed. Frame intervals in ms, mobile emulation only.',
  )
})
