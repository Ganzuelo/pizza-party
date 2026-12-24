import assert from 'node:assert/strict'
import { run } from './browser.mjs'

await run(async (page) => {
  const open = async (options) => {
    const p = await page(options)
    await p.click('#start')
    await p.click('#max')
    await p.waitForSelector('main[data-mode="play"]')
    await p.evaluate(() => {
      window.requestAnimationFrame = () => {}
      testGame.world.muted = true
    })
    await p.waitForTimeout(100)
    return p
  }
  // Walk into the nth pit of the level and play on for some seconds after the respawn.
  const fall = (p, n, after) => p.evaluate(([n, after]) => {
    const { world: w, tick, step, keys, respawn, render } = testGame
    const { start, stop } = testGame.rooms[w.level]
    const [left] = w.gaps.filter(([l]) => l > start && l < stop)[n]
    respawn(left - 60)
    w.foes = []
    const { hp } = w.hero
    keys.add('right')
    for (let i = 0; i < 480 && w.hero.hp === hp; i++) tick(step)
    keys.clear()
    for (let i = 0; i < after / step; i++) tick(step)
    render()
    return { lost: hp - w.hero.hp, text: w.toast, mode: w.mode, status: document.querySelector('#status').textContent, phone: document.querySelector('#phoneToast').textContent }
  }, [n, after])
  const snap = (p, name) => p.screenshot({ path: 'test-results/pit-sign-' + name + '.png' })

  for (const level of ['office', 'office-nano']) {
    const p = await open({ level })
    for (const [i, text] of ['BUDGET CUTS', 'WE’RE DOWNSIZING', 'THAT COUNTS AS YOUR LUNCH BREAK', 'THIS WILL GO IN YOUR FILE', 'BUDGET CUTS'].entries()) {
      await p.evaluate(() => { testGame.world.hero.hp = 3 })
      const got = await fall(p, i % 4, 0.8)
      assert.deepEqual(got, { lost: 1, text, mode: 'play', status: text, phone: text })
      const suit = await p.evaluate(() => [testGame.world.pitSign.art, !!testGame.art[testGame.world.pitSign.art]])
      assert.ok(suit[0] !== 'turtleSignSafety' && suit[1], 'Ben wears his suit indoors')
      await snap(p, level + '-' + i)
    }
    // Ben leaves on his own, and the last heart goes straight to the lose screen.
    await p.evaluate(() => { testGame.world.hero.hp = 3 })
    await fall(p, 0, 0.1)
    await snap(p, level + '-rising')
    await fall(p, 0, 2.1)
    await snap(p, level + '-gone')
    await p.evaluate(() => { testGame.world.hero.hp = 1 })
    assert.equal((await fall(p, 0, 0)).mode, 'lost')
    await p.close()
  }

  const still = await open({ level: 'office', reducedMotion: 'reduce' })
  await fall(still, 0, 0.02)
  await snap(still, 'reduced-motion')
  const phone = await open({ level: 'office', viewport: { width: 390, height: 844 } })
  await fall(phone, 0, 0.8)
  await snap(phone, 'portrait')
  // On the street, Ben warns about the first manhole. The first fall still reads BUDGET CUTS.
  const street = await open({ level: 'commute' })
  const warning = await street.evaluate(() => {
    const { world: w, tick, step, keys, respawn, render } = testGame
    const quiet = w.toastTime <= 0
    respawn(w.flags[0] - 200)
    w.traffic = []
    keys.add('right')
    for (let i = 0; i < 480 && !w.passed; i++) tick(step)
    keys.clear()
    for (let i = 0; i < 0.8 / step; i++) tick(step)
    render()
    return { quiet, sign: w.pitSign?.lines.join(' '), art: w.pitSign?.art, loaded: !!testGame.art[w.pitSign?.art], hp: w.hero.hp }
  })
  assert.deepEqual(warning, { quiet: true, sign: 'WATCH OUT!', art: 'turtleSignSafety', loaded: true, hp: 3 })
  await snap(street, 'warning')
  for (const [i, text] of ['BUDGET CUTS', 'WE’RE DOWNSIZING', 'THAT COUNTS AS YOUR LUNCH BREAK', 'THIS WILL GO IN YOUR FILE'].entries()) {
    await street.evaluate(() => { testGame.world.hero.hp = 3; testGame.world.traffic = [] })
    assert.equal((await fall(street, i % 2, 0.5)).text, text)
    assert.equal(await street.evaluate(() => testGame.world.pitSign.art), 'turtleSignSafety')
    await snap(street, 'commute-' + i)
  }
  await snap(street, 'commute')
})
console.log('Pit sign checks passed')
