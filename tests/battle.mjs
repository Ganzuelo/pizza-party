import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { Readable } from 'node:stream'
import { pathToFileURL } from 'node:url'
import { leaderboard } from '../server/board.js'
import bosses from '../src/bosses.json' with { type: 'json' }
import { fullGame, bossRoute } from '../src/boards.js'
import { run } from './browser.mjs'

// Answer the game's requests with the real API on a private database, so tests never reach Neon.
const db = new PGlite()
await db.exec(await readFile('server/schema.sql', 'utf8'))
const handle = leaderboard(async (sql, params) => (await db.query(sql, params)).rows)
const saved = async () =>
  (await db.query('SELECT route, difficulty, nickname, slices, elapsed_ms AS ms FROM pizza_runs ORDER BY posted_at')).rows
async function useBoard(p) {
  await p.route('**/api/leaderboard*', async (route) => {
    const request = route.request()
    const req = Readable.from(request.postData() ? [request.postData()] : [])
    Object.assign(req, { headers: request.headers(), method: request.method(), url: request.url() })
    let body
    const res = { setHeader() {}, end(raw) { body = raw } }
    await handle(req, res)
    await route.fulfill({ status: res.statusCode, contentType: 'application/json', body })
  })
}
const inBosses = (p) => p.waitForSelector('main[data-mode="bosses"]')
const inFight = (p, id) =>
  p.waitForFunction((id) => testGame.world.mode === 'play' && testGame.world.boss?.id === id, id)
// Stop the real-time loop so only the test advances the fight.
const freeze = (p) => p.evaluate(() => {
  window.requestAnimationFrame = () => {}
  testGame.world.muted = true
})
const fight = (p) => p.evaluate(() => {
  const { world: w, keys, press, tick, step, ground } = testGame
  for (let i = 0; i < 16000 && w.mode === 'play'; i++) {
    keys.clear()
    const b = w.boss
    if (b.stage === 'dizzy') {
      const d = b.x - w.hero.x
      if (Math.abs(d) > 25) keys.add(d > 0 ? 'right' : 'left')
      if (Math.abs(d) < 220 && w.hero.on) press('jump')
      if (w.hero.y > ground - 265) keys.add('jump')
    } else if (b.stage === 'torpedo') {
      const approaching = (b.x - w.hero.x) * b.dir < 0
      if (approaching && Math.abs(b.x - w.hero.x) < 320) {
        if (w.hero.on) press('jump')
        keys.add('jump')
      }
      if (!w.hero.on) keys.add('jump')
    } else if (b.stage === 'roll' || b.stage === 'windup') {
      const safe = b.x > 800 ? 320 : 1280
      const d = safe - w.hero.x
      if (Math.abs(d) > 35) keys.add(d > 0 ? 'right' : 'left')
      if (Math.abs(b.x - w.hero.x) < 210 && w.hero.on) press('jump')
      if (!w.hero.on) keys.add('jump')
    }
    tick(step)
  }
  return { mode: w.mode, ms: Math.round(w.t * 1000) }
})
const lose = (p) => p.evaluate(() => {
  const { world: w, tick, step } = testGame
  for (let i = 0; i < 12000 && w.mode === 'play'; i++) tick(step)
  return { mode: w.mode, t: w.t }
})
const fresh = (p) => p.evaluate(() => {
  const { t, hero, boss, slices } = testGame.world
  return { t, hp: hero.hp, hits: boss.hits, slices }
})
const start = { t: 0, hp: 3, hits: 0, slices: 0 }

await run(async (page) => {
  const phone = { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }
  const p = await page(phone)
  await useBoard(p)
  const best = () => p.evaluate(() =>
    Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('meets-v1-next-'))))
  await p.evaluate(
    (route) => localStorage.setItem('meets-v1-next-v1-hard-campaign-' + route, 99),
    fullGame,
  )
  const records = await best()

  await p.tap('#battle')
  await p.tap('[data-difficulty="hard"]')
  await p.tap('#anita')
  await inBosses(p)
  assert.equal(await p.textContent('#fighter'), 'Anita Raise · Hard')
  assert.deepEqual(
    await p.locator('#bosses .card').evaluateAll((list) => list.map((card) => card.dataset.boss)),
    bosses.map((boss) => boss.id),
  )
  await p.screenshot({ path: 'test-results/battle-mobile.png' })
  await freeze(p)
  for (const [i, { id }] of bosses.entries()) {
    // Every board opens before a fight, with nothing to post.
    await p.locator('#bosses .rank').nth(i).tap()
    await p.waitForFunction(() => document.querySelector('#boardStatus').textContent.startsWith('No times yet'))
    assert.equal(await p.inputValue('#route'), bossRoute(id))
    assert.equal(await p.inputValue('#division'), 'hard')
    assert.equal(await p.isVisible('#shareRun'), false)
    await p.tap('#boardClose')
    await p.tap('[data-boss="' + id + '"]')
    await inFight(p, id)
    assert.deepEqual(await fresh(p), start)
    await p.tap('#pause')
    await p.tap('#reset')
    await inBosses(p)
  }

  await p.tap('[data-boss="bill"]')
  await inFight(p, 'bill')
  const loss = await lose(p)
  assert.equal(loss.mode, 'lost')
  assert.ok(loss.t > 1)
  assert.equal(await p.isVisible('#postScore'), false)
  await p.tap('#again')
  assert.deepEqual(await fresh(p), start)

  const win = await fight(p)
  assert.equal(win.mode, 'won')
  assert.equal(await p.textContent('#title'), 'Quarter Ended')
  assert.match(await p.innerText('#details'), new RegExp((win.ms / 1000).toFixed(3) + ' s'))
  await p.screenshot({ path: 'test-results/battle-won.png' })
  await p.tap('#postScore')
  await p.waitForSelector('#shareRun')
  const billRoute = bossRoute('bill')
  assert.equal(await p.inputValue('#route'), billRoute)
  // The win can only be posted to its own boss and difficulty.
  for (const [menu, other, own] of [['#division', 'easy', 'hard'], ['#route', fullGame, billRoute]]) {
    await p.selectOption(menu, other)
    assert.equal(await p.isVisible('#shareRun'), false)
    await p.selectOption(menu, own)
    assert.equal(await p.isVisible('#shareRun'), true)
  }
  await p.fill('#nickname', 'Boss Tester')
  await p.press('#nickname', 'Enter')
  await p.waitForSelector('#board tbody tr')
  assert.match(await p.innerText('#board tbody'), /Boss Tester/)
  assert.equal(await p.isVisible('#board th:last-child'), false)
  assert.equal(await p.isVisible('#board tbody td:last-child'), false)
  await p.screenshot({ path: 'test-results/battle-board.png' })
  assert.deepEqual(await saved(), [
    { route: billRoute, difficulty: 'hard', nickname: 'Boss Tester', slices: 0, ms: win.ms },
  ])
  await p.selectOption('#route', fullGame)
  await p.waitForFunction(() => document.querySelector('#boardStatus').textContent.startsWith('No times yet'))
  await p.tap('#boardClose')
  assert.deepEqual(await best(), records)

  await p.tap('#again')
  assert.deepEqual(await fresh(p), start)
  assert.equal((await fight(p)).mode, 'won')
  await p.tap('#reset')
  await inBosses(p)
  await p.close()

  // Keyboard only, on a desktop.
  const k = await page()
  await k.focus('#battle')
  await k.keyboard.press('Enter')
  await k.waitForSelector('main[data-mode="select"]')
  await k.keyboard.press('Enter')
  await inBosses(k)
  await k.screenshot({ path: 'test-results/battle.png' })
  const focused = () => k.evaluate(() => document.activeElement.dataset.boss)
  assert.equal(await focused(), bosses[0].id)
  for (let i = 1; i <= bosses.length; i++) {
    await k.keyboard.press('ArrowRight')
    assert.equal(await focused(), bosses[i % bosses.length].id)
  }
  await k.keyboard.press('ArrowLeft')
  assert.equal(await focused(), bosses.at(-1).id)
  await k.keyboard.press('Escape')
  await k.waitForSelector('main[data-mode="select"]')
  await k.keyboard.press('Space')
  await inBosses(k)
  await k.keyboard.press('Enter')
  await inFight(k, bosses[0].id)
  await k.close()

  const offline = await page(
    { ...phone, offline: true, viewport: { width: 390, height: 844 } },
    pathToFileURL(resolve('dist/Pizza-Party.html')).href,
  )
  await offline.screenshot({ path: 'test-results/title-portrait.png' })
  await offline.tap('#battle')
  await offline.tap('#max')
  await inBosses(offline)
  assert.equal(await offline.locator('#bosses .rank').count(), 0)
  await offline.screenshot({ path: 'test-results/battle-portrait.png' })
  await offline.tap('[data-boss="bill"]')
  await offline.waitForSelector('main[data-mode="play"]')
  await offline.screenshot({ path: 'test-results/battle-offline.png' })
})
await db.close()
console.log('Battle Mode menu, retry, win, posting, keyboard and offline passed')
