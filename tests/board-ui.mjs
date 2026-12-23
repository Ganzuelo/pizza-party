import assert from 'node:assert/strict'
import { run } from './browser.mjs'
await run(async page => {
  const p = await page({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
  await p.click('#scores')
  await p.waitForSelector('#temporaryBoard')
  await p.keyboard.press('Escape')
  await p.evaluate(() => testGame.practice())
  await p.click('#max')
  await p.waitForSelector('main[data-mode="play"]')
  await p.evaluate(async () => {
    const { state } = await import('/src/session.js')
    const w = testGame.world
    w.t = w.best = 101.875
    w.slices = 35
    state('won')
  })
  assert.equal(await p.isVisible('#postScore'), false)
  await p.evaluate(async () => {
    const { state } = await import('/src/session.js')
    testGame.world.boss.practice = false
    state('won')
  })
  await p.click('#postScore')
  await p.fill('#nickname','Test Player')
  await p.press('#nickname','Enter')
  await p.waitForSelector('#board tbody tr')
  assert.match(await p.innerText('#board tbody'), /Test Player/)
  assert.equal(await p.isVisible('#shareRun'), false)
  await p.click('#boardClose')
  await p.click('#home')
  await p.click('#scores')
  await p.waitForSelector('#board tbody tr')
  console.log('Temporary board post and title screen read passed')
})
