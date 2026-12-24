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
    const counts = { max: 20, anita: 20, manager: 8, scope: 8, turtle: 7, bull: 9, gull: 17, porcupine: 5, phil: 7, ceo: 13 }
    assert.equal(await p.locator('#roster button').count(), Object.keys(counts).length)
    for (const [id, count] of Object.entries(counts)) {
      const card = p.locator('[data-id="' + id + '"]')
      if (p === mobile) await card.tap()
      else await card.click()
      assert.equal(await card.getAttribute('aria-pressed'), 'true')
      assert.equal(await p.locator('#poses button').count(), count)
      assert.ok((await p.textContent('#story')).length > 40, id + ' needs a story')
      assert.ok(!(await p.textContent('#story')).startsWith('No story yet'), id + ' needs a story')
      assert.ok(await p.locator('#abilities li strong').count() > 0, id + ' needs abilities')
      await p.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())))
      if (['manager', 'scope', 'turtle', 'bull', 'gull', 'porcupine'].includes(id)) {
        const imgs = await p.locator('#poses img').evaluateAll(nodes =>
          new Set(nodes.filter(img => img.naturalWidth > 0).map(img => img.src)).size)
        assert.equal(imgs, count, id + ' should have distinct images')
        const labels = await p.locator('#poses button').allTextContents()
        if (id === 'bull') {
          assert.deepEqual(labels.slice(-4), ['Inhale', 'Exhale', 'Boop', 'Defeated'])
        } else if (id === 'porcupine') {
          assert.deepEqual(labels, ['Idle', 'Brace', 'Quills up', 'Quills raised', 'Settle'])
        } else {
          assert.ok(labels.includes('Stomped') && labels.includes('Flattened'))
        }
        if (id === 'manager' || id === 'scope') {
          assert.deepEqual(labels, ['Patrol', 'Walk 1', 'Walk 2', 'Walk 3', 'Walk 4', 'Look back', 'Stomped', 'Flattened'])
        }
        if (id === 'gull') {
          assert.ok(labels.includes('Dazed') && labels.includes('Seated'))
          assert.equal(labels.filter(l => l.endsWith('· Empty')).length, 4)
          assert.equal(labels.filter(l => l.endsWith('· Pizza')).length, 4)
        }
      }
      if (id === 'max' || id === 'anita') await p.waitForSelector('#poses canvas[height="384"]')
      if (id === 'phil') {
        assert.equal(await p.textContent('#name'), 'Phil Phishman')
        assert.deepEqual(await p.locator('#poses button').allTextContents(),
          ['Idle', 'Wind-up', 'Throw', 'Stomped', 'Flattened', 'Flying envelope', 'Throw animation'])
      }
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await p.click('#poses button:first-child')
      await p.keyboard.press('ArrowLeft')
      assert.equal(await p.textContent('#number'), count + ' / ' + count)
      if (id === 'phil') {
        const animation = await p.locator('#preview img').evaluate(async (img) => {
          await img.decode()
          return [img.naturalWidth, img.naturalHeight, img.src !== document.querySelector('#poses button:last-child img').src]
        })
        assert.deepEqual(animation, [560, 246, true])
      }
      if (id === 'ceo') {
        assert.equal(await p.textContent('#pose'), 'Tornado attack')
        for (const label of ['Spin-up', 'Spin 1', 'Dizzy left', 'Head boop']) {
          const src = await p.locator('#poses button').filter({ hasText: label })
            .locator('img').evaluate(img => img.src)
          await p.waitForFunction(expected => {
            const frame = document.querySelector('#preview img')
            return frame.naturalWidth && frame.src === expected
          }, src)
        }
      }
      await p.click('#next')
      assert.equal(await p.textContent('#number'), '1 / ' + count)
      await p.keyboard.press('Escape')
    }
    await p.click('#slideshow')
    await p.waitForFunction(() => document.querySelector('#number').textContent === '2 / 13')
    await p.click('#toggle')
    assert.equal(await p.textContent('#toggle'), 'Play poses')
    await p.click('#close')
    await p.close()
  }
  console.log('LAN and offline galleries passed')
})
