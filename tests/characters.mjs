import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { run, url } from './browser.mjs'

await run(async (page) => {
  const gallery = await page({}, url + 'characters.html')
  const mobile = await page(
    { offline: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    pathToFileURL(resolve('dist/Pizza-Party-Characters.html')).href,
  )
  for (const p of [gallery, mobile]) {
    const counts = { max: 16, anita: 16, manager: 3, scope: 3, turtle: 7, bull: 7, gull: 17, ceo: 4 }
    assert.equal(await p.locator('#roster button').count(), Object.keys(counts).length)
    for (const [id, count] of Object.entries(counts)) {
      const card = p.locator('[data-id="' + id + '"]')
      if (p === mobile) await card.tap()
      else await card.click()
      assert.equal(await card.getAttribute('aria-pressed'), 'true')
      assert.equal(await p.locator('#poses button').count(), count)
      await p.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())))
      if (['turtle', 'bull', 'gull'].includes(id)) {
        const imgs = await p.locator('#poses img').evaluateAll(nodes =>
          new Set(nodes.filter(img => img.naturalWidth > 0).map(img => img.src)).size)
        assert.equal(imgs, count, id + ' should have distinct images')
        const labels = await p.locator('#poses button').allTextContents()
        assert.ok(labels.includes('Stomped') && labels.includes('Flattened'))
        if (id === 'gull') {
          assert.ok(labels.includes('Dazed') && labels.includes('Seated'))
          assert.equal(labels.filter(l => l.endsWith('· Empty')).length, 4)
          assert.equal(labels.filter(l => l.endsWith('· Pizza')).length, 4)
        }
      }
      if (id === 'max' || id === 'anita') await p.waitForSelector('#poses canvas[height="384"]')
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await p.click('#poses button:first-child')
      await p.keyboard.press('ArrowLeft')
      assert.equal(await p.textContent('#number'), count + ' / ' + count)
      await p.click('#next')
      assert.equal(await p.textContent('#number'), '1 / ' + count)
      await p.keyboard.press('Escape')
    }
    await p.click('#slideshow')
    await p.waitForFunction(() => document.querySelector('#number').textContent === '2 / 4')
    await p.click('#toggle')
    assert.equal(await p.textContent('#toggle'), 'Play poses')
    await p.click('#close')
    await p.close()
  }
  console.log('LAN and offline galleries passed')
})
